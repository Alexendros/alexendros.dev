-- Almacén operativo del formulario de contacto y del colector CSP en Amplify
-- (decisión 0052). Sustituye a Upstash en los builds DEPLOY_TARGET=amplify.
-- Solo service_role (la función SSR, firmada con el rol IAM del entorno) puede
-- ejecutar estas funciones; anon y authenticated no tienen acceso a nada.
-- Cada operación es una función para que la comprobación y la escritura sean
-- atómicas, como lo eran los scripts Lua de Redis.

-- Límite de envíos por ventana deslizante (registro de intentos).
create table public.rate_limit_hits (
  bucket text not null,
  subject text not null,
  hit_at timestamptz not null default now()
);
create index rate_limit_hits_lookup on public.rate_limit_hits (bucket, subject, hit_at);
alter table public.rate_limit_hits enable row level security;

create function public.rate_limit_hit(
  p_bucket text,
  p_subject text,
  p_limit integer,
  p_window_seconds integer
) returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_window interval := make_interval(secs => p_window_seconds);
  v_count integer;
  v_oldest timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended('rl:' || p_bucket || ':' || p_subject, 0));

  delete from public.rate_limit_hits
  where bucket = p_bucket and subject = p_subject and hit_at <= now() - v_window;

  -- Limpieza ocasional de sujetos que no han vuelto.
  if random() < 0.02 then
    delete from public.rate_limit_hits where hit_at <= now() - interval '1 day';
  end if;

  select count(*), min(hit_at) into v_count, v_oldest
  from public.rate_limit_hits
  where bucket = p_bucket and subject = p_subject;

  if v_count < p_limit then
    insert into public.rate_limit_hits (bucket, subject) values (p_bucket, p_subject);
    return jsonb_build_object(
      'success', true,
      'reset', floor(extract(epoch from coalesce(v_oldest, now()) + v_window) * 1000)
    );
  end if;

  return jsonb_build_object(
    'success', false,
    'reset', floor(extract(epoch from v_oldest + v_window) * 1000)
  );
end;
$$;

-- Idempotencia del formulario: registro JSON con caducidad.
create table public.contact_idempotency (
  key text primary key,
  record jsonb not null,
  expires_at timestamptz not null
);
create index contact_idempotency_expires on public.contact_idempotency (expires_at);
alter table public.contact_idempotency enable row level security;

create function public.contact_idempotency_get(p_key text) returns jsonb
language sql
stable
set search_path = ''
as $$
  select record from public.contact_idempotency where key = p_key and expires_at > now();
$$;

create function public.contact_idempotency_try_create(
  p_key text,
  p_record jsonb,
  p_ttl_seconds integer
) returns boolean
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_rows integer;
begin
  delete from public.contact_idempotency where expires_at <= now();
  insert into public.contact_idempotency (key, record, expires_at)
  values (p_key, p_record, now() + make_interval(secs => p_ttl_seconds))
  on conflict (key) do nothing;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

create function public.contact_idempotency_compare_and_set(
  p_key text,
  p_expected_owner text,
  p_expected_status text,
  p_record jsonb,
  p_ttl_seconds integer
) returns boolean
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_rows integer;
begin
  update public.contact_idempotency
  set record = p_record, expires_at = now() + make_interval(secs => p_ttl_seconds)
  where key = p_key
    and expires_at > now()
    and record ->> 'ownerId' = p_expected_owner
    and record ->> 'status' = p_expected_status;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

-- Contadores de violaciones CSP por ventana fija, con cupo de claves por disposición.
create table public.csp_signal_counters (
  window_id bigint not null,
  field text not null,
  value integer not null default 0,
  primary key (window_id, field)
);
alter table public.csp_signal_counters enable row level security;

create function public.csp_signal_increment(
  p_field text,
  p_window_seconds integer,
  p_max_keys integer,
  p_overflow_field text,
  p_size_field text
) returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_window bigint := floor(extract(epoch from now()) / p_window_seconds);
  v_field text := p_field;
  v_overflow boolean := false;
  v_size integer;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('csp-signal', 0));

  delete from public.csp_signal_counters where window_id < v_window;

  if not exists (
    select 1 from public.csp_signal_counters where window_id = v_window and field = p_field
  ) then
    select coalesce(value, 0) into v_size
    from public.csp_signal_counters where window_id = v_window and field = p_size_field;
    if coalesce(v_size, 0) >= p_max_keys then
      v_field := p_overflow_field;
      v_overflow := true;
    else
      insert into public.csp_signal_counters (window_id, field, value)
      values (v_window, p_size_field, 1)
      on conflict (window_id, field) do update set value = public.csp_signal_counters.value + 1;
    end if;
  end if;

  insert into public.csp_signal_counters (window_id, field, value)
  values (v_window, v_field, 1)
  on conflict (window_id, field) do update set value = public.csp_signal_counters.value + 1
  returning value into v_count;

  return jsonb_build_object('count', v_count, 'overflow', v_overflow);
end;
$$;

-- Comprobación de vida: mantiene el backend en uso (el plan Basic lo pausa tras 7 días).
create function public.store_health() returns boolean
language sql
stable
set search_path = ''
as $$ select true $$;

-- Una función nueva se puede ejecutar por PUBLIC: se retira y se concede solo a service_role.
revoke all on function public.rate_limit_hit(text, text, integer, integer) from public;
revoke all on function public.contact_idempotency_get(text) from public;
revoke all on function public.contact_idempotency_try_create(text, jsonb, integer) from public;
revoke all on function public.contact_idempotency_compare_and_set(text, text, text, jsonb, integer) from public;
revoke all on function public.csp_signal_increment(text, integer, integer, text, text) from public;
revoke all on function public.store_health() from public;

grant execute on function public.rate_limit_hit(text, text, integer, integer) to service_role;
grant execute on function public.contact_idempotency_get(text) to service_role;
grant execute on function public.contact_idempotency_try_create(text, jsonb, integer) to service_role;
grant execute on function public.contact_idempotency_compare_and_set(text, text, text, jsonb, integer) to service_role;
grant execute on function public.csp_signal_increment(text, integer, integer, text, text) to service_role;
grant execute on function public.store_health() to service_role;

grant select, insert, update, delete on public.rate_limit_hits to service_role;
grant select, insert, update, delete on public.contact_idempotency to service_role;
grant select, insert, update, delete on public.csp_signal_counters to service_role;
