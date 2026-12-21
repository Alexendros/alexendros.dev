import { createHash } from 'node:crypto';
import type { ContactIdempotencyRecord, ContactIdempotencyStore } from './contactIdempotency';
import type { CspSignalStore } from './cspSignals';
import { signalBudgetFields, CSP_SIGNAL_MAX_KEYS, CSP_SIGNAL_WINDOW_SECONDS } from './cspSignals';
import type { RateLimitResult } from './contactHandler';

/**
 * Almacén operativo en la base Postgres del backend de Amplify (decisión 0052).
 * Cada operación es una función SQL de `migrations/` (atómica, solo service_role).
 * Sustituye a Upstash en los builds `DEPLOY_TARGET=amplify`.
 */

export type RpcResult = { data: unknown; error: unknown };
export type RpcCaller = (fn: string, args: Record<string, unknown>) => Promise<RpcResult>;

export class AmplifyStoreError extends Error {
  constructor(fn: string) {
    super(`amplify_store_error:${fn}`);
    this.name = 'AmplifyStoreError';
  }
}

async function call(rpc: RpcCaller, fn: string, args: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await rpc(fn, args);
  if (error) throw new AmplifyStoreError(fn);
  return data;
}

/** La IP no se guarda en claro: basta un identificador estable para contar intentos. */
export function rateLimitSubject(ip: string): string {
  return createHash('sha256').update(ip).digest('hex');
}

export function createAmplifyRateLimiter(
  rpc: RpcCaller,
  opts: { bucket: string; limit: number; windowSeconds: number }
): (ip: string) => Promise<RateLimitResult> {
  return async (ip) => {
    const data = (await call(rpc, 'rate_limit_hit', {
      p_bucket: opts.bucket,
      p_subject: rateLimitSubject(ip),
      p_limit: opts.limit,
      p_window_seconds: opts.windowSeconds
    })) as { success?: unknown; reset?: unknown } | null;
    if (!data || typeof data.success !== 'boolean') throw new AmplifyStoreError('rate_limit_hit');
    const reset = Number(data.reset);
    return { success: data.success, ...(Number.isFinite(reset) ? { reset } : {}) };
  };
}

function asRecord(value: unknown): ContactIdempotencyRecord | null {
  if (value && typeof value === 'object') return value as ContactIdempotencyRecord;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as ContactIdempotencyRecord;
    } catch {
      return null;
    }
  }
  return null;
}

export function createAmplifyContactIdempotencyStore(rpc: RpcCaller): ContactIdempotencyStore {
  return {
    async get(key) {
      return asRecord(await call(rpc, 'contact_idempotency_get', { p_key: key }));
    },
    async tryCreate(key, record, ttlSeconds) {
      return (
        (await call(rpc, 'contact_idempotency_try_create', {
          p_key: key,
          p_record: record,
          p_ttl_seconds: ttlSeconds
        })) === true
      );
    },
    async compareAndSet(key, expected, record, ttlSeconds) {
      return (
        (await call(rpc, 'contact_idempotency_compare_and_set', {
          p_key: key,
          p_expected_owner: expected.ownerId,
          p_expected_status: expected.status,
          p_record: record,
          p_ttl_seconds: ttlSeconds
        })) === true
      );
    }
  };
}

export function createAmplifyCspSignalStore(rpc: RpcCaller): CspSignalStore {
  return {
    async increment(candidate, disposition) {
      const fields = signalBudgetFields(disposition);
      const data = (await call(rpc, 'csp_signal_increment', {
        p_field: candidate,
        p_window_seconds: CSP_SIGNAL_WINDOW_SECONDS,
        p_max_keys: CSP_SIGNAL_MAX_KEYS,
        p_overflow_field: fields.overflow,
        p_size_field: fields.size
      })) as { count?: unknown; overflow?: unknown } | null;
      const count = Number(data?.count);
      if (!Number.isFinite(count)) throw new AmplifyStoreError('csp_signal_increment');
      return { count, overflow: data?.overflow === true };
    }
  };
}

/** URL del backend que Amplify inyecta en el build y en la ejecución. */
export function amplifyBackendUrl(): string | undefined {
  return typeof process !== 'undefined' ? process.env.AMPLIFY_BACKEND_URL || undefined : undefined;
}

let cachedRpc: RpcCaller | null = null;

/**
 * Cliente de servicio (service_role) firmado con el rol IAM del entorno.
 * Import dinámico: el build de Vercel no carga el SDK.
 */
export async function amplifyRpc(): Promise<RpcCaller | null> {
  // Constante del build (vite.define): en Vercel, el resto se elimina y el SDK no entra en la función.
  if (typeof __DEPLOY_TARGET__ === 'undefined' || __DEPLOY_TARGET__ !== 'amplify') return null;
  if (cachedRpc) return cachedRpc;
  const url = amplifyBackendUrl();
  if (!url) return null;
  const [{ createClient }, { fromNodeProviderChain }] = await Promise.all([
    import('@aws-amplifygen3/backend-client-js'),
    import('@aws-sdk/credential-providers')
  ]);
  const client = createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
  cachedRpc = async (fn, args) => {
    // El tipado del SDK espera el esquema generado; aquí basta la llamada sin tipos.
    const { data, error } = await (
      client as unknown as {
        rpc: (f: string, a: Record<string, unknown>) => Promise<RpcResult>;
      }
    ).rpc(fn, args);
    return { data, error };
  };
  return cachedRpc;
}
