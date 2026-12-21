import { readBodyWithLimit } from './readBodyWithLimit';
import {
  buildContactMessage,
  escapeHtml,
  sanitizeMailHeaderValue,
  isHoneypotFilled,
  parseContactBody,
  reasonLabels,
  type ContactInput
} from './contactSchema';
import {
  beginContactIdempotency,
  contactPayloadFingerprint,
  finishContactIdempotency,
  resolveContactIdempotencyKey,
  type ContactIdempotencyStore
} from './contactIdempotency';
import { isSmtpFailureBeforeDelivery, resolveSmtpConfig, type SmtpConfig } from './smtpConfig';
import { CONTACT_RATE_LIMIT_PER_MINUTE } from './contactLimits';

export const CONTACT_MAX_BODY_BYTES = 16_384;
export { CONTACT_RATE_LIMIT_PER_MINUTE };

export {
  CONTACT_IDEMPOTENCY_TTL_SECONDS,
  CONTACT_IDEMPOTENCY_KEY_PREFIX,
  resolveContactIdempotencyKey,
  contactPayloadFingerprint
} from './contactIdempotency';

const JSON_HEADERS = { 'Content-Type': 'application/json' } as const;

export type ContactEnv = {
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  /** Backend de Amplify (decisión 0052): sustituye a Upstash en ese despliegue. */
  AMPLIFY_BACKEND_URL?: string;
};

/** Hay almacén para límite e idempotencia: Upstash (Vercel) o el backend de Amplify. */
export function hasContactStore(env: ContactEnv): boolean {
  return Boolean(
    env.AMPLIFY_BACKEND_URL || (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)
  );
}

export type RateLimitResult = {
  success: boolean;
  reset?: number;
  reason?: string;
};

export type ContactMailPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  replyTo?: string;
  smtp: SmtpConfig;
};

export type ContactDeps = {
  getEnv: () => ContactEnv;
  rateLimit: (ip: string) => Promise<RateLimitResult>;
  sendMail: (payload: ContactMailPayload) => Promise<void>;
  /** Almacén de idempotencia con estados y lease por propietario. */
  idempotencyStore?: ContactIdempotencyStore;
  createRequestId?: () => string;
  nowMs?: () => number;
};

function json(status: number, body: unknown, extraHeaders?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders }
  });
}

function logEvent(
  level: 'info' | 'error',
  event: string,
  requestId: string,
  ok: boolean,
  extra?: Record<string, unknown>
): void {
  const line = JSON.stringify({ event, ok, requestId, ...extra });
  if (level === 'error') console.error(line);
  else console.info(line);
}

export type DeployPlatform = 'vercel' | 'amplify';

/** Plataforma del build (vite.define en astro.config.mjs); en tests, Vercel. */
export function deployPlatform(): DeployPlatform {
  return typeof __DEPLOY_TARGET__ !== 'undefined' && __DEPLOY_TARGET__ === 'amplify'
    ? 'amplify'
    : 'vercel';
}

/** Cabecera de IP que fija la plataforma (un cliente no puede forjarla tras su proxy). */
export const AMPLIFY_DEFAULT_IP_HEADER = 'cloudfront-viewer-address';

/** `198.51.100.10:46532` → `198.51.100.10`; `[2001:db8::1]:443` → `2001:db8::1`. */
export function stripPort(value: string): string {
  const v = value.trim();
  const bracket = v.match(/^\[([^\]]+)\](?::\d+)?$/);
  if (bracket) return bracket[1] ?? '';
  return /^[^:]+:\d+$/.test(v) ? v.slice(0, v.lastIndexOf(':')) : v;
}

/**
 * IP del cliente para rate-limit. Nunca se usa `x-forwarded-for` (el primer salto
 * no es fiable si un cliente lo forja antes del proxy).
 * - Vercel: la plataforma fija `x-real-ip`.
 * - Amplify (CloudFront): `CloudFront-Viewer-Address` (ip:puerto), o la cabecera que
 *   nombre `CLIENT_IP_HEADER` si la plataforma usa otra. En Amplify no se lee
 *   `x-real-ip`, que allí podría llegar del cliente.
 * Sin IP de plataforma: cadena vacía → el handler responde 503 fail-closed.
 */
export function clientIp(
  request: Request,
  platform: DeployPlatform = deployPlatform(),
  ipHeader: string | undefined = typeof process !== 'undefined'
    ? process.env.CLIENT_IP_HEADER
    : undefined
): string {
  if (platform === 'vercel') return request.headers.get('x-real-ip')?.trim() ?? '';
  const header = ipHeader?.trim().toLowerCase() || AMPLIFY_DEFAULT_IP_HEADER;
  return stripPort(request.headers.get(header)?.split(',')[0] ?? '');
}

export function isJsonContentType(request: Request): boolean {
  const ct = request.headers.get('content-type');
  if (!ct) return false;
  const media = ct.split(';')[0]?.trim().toLowerCase();
  return media === 'application/json';
}

export function methodNotAllowed(): Response {
  return json(405, { error: 'Method not allowed' }, { Allow: 'POST' });
}

function mailFields(data: ContactInput) {
  const subject = reasonLabels[data.reason];
  const message = buildContactMessage(data);
  const email = data.email ?? 'sin-correo@alexendros.dev';
  return {
    name: data.name,
    email,
    subject,
    message,
    replyTo: data.email
  };
}

/**
 * Handler de contrato para POST /api/contact.
 * Fail-closed si Upstash no está configurado o falla.
 * Contrato de idempotencia: 200 accepted (+replay), 202 processing, 409 conflict,
 * 503 retryable_failure | unknown. Un claim ocupado no es éxito final.
 *
 * `accepted` = la aplicación aceptó el envío (SMTP encolado/aceptado por el
 * transporte o replay idempotente). No demuestra llegada a bandeja ni lectura.
 */
export async function handleContactPost(request: Request, deps: ContactDeps): Promise<Response> {
  const requestId = deps.createRequestId?.() ?? crypto.randomUUID();
  const nowMs = deps.nowMs?.() ?? Date.now();

  if (!isJsonContentType(request)) {
    logEvent('info', 'contact_unsupported_media', requestId, false);
    return json(415, { error: 'Unsupported media type' });
  }

  const contentLength = request.headers.get('content-length');
  if (contentLength) {
    const len = Number(contentLength);
    if (Number.isFinite(len) && len > CONTACT_MAX_BODY_BYTES) {
      logEvent('info', 'contact_payload_too_large', requestId, false);
      return json(413, { error: 'Payload too large' });
    }
  }

  const bodyRead = await readBodyWithLimit(request, CONTACT_MAX_BODY_BYTES);
  if (!bodyRead.ok) {
    if (bodyRead.reason === 'too_large') {
      logEvent('info', 'contact_payload_too_large', requestId, false);
      return json(413, { error: 'Payload too large' });
    }
    return json(400, { error: 'Invalid request' });
  }
  const raw = bodyRead.text;

  let data: unknown = null;
  try {
    data = raw.length === 0 ? null : JSON.parse(raw);
  } catch {
    return json(400, { error: 'Invalid request' });
  }

  const parsed = parseContactBody(data);
  if (!parsed.success) {
    return json(400, { error: 'Invalid request' });
  }

  if (isHoneypotFilled(parsed.data.honeypot)) {
    logEvent('info', 'contact_honeypot', requestId, true);
    return json(200, { ok: true, status: 'accepted', requestId, replay: false });
  }

  const env = deps.getEnv();
  const ip = clientIp(request);
  if (!ip) {
    // Solo nombres de cabecera (nunca valores): permiten ver en los logs qué
    // cabecera de IP entrega la plataforma y fijarla con CLIENT_IP_HEADER.
    logEvent('error', 'contact_ip_missing', requestId, false, {
      platform: deployPlatform(),
      headerNames: [...request.headers.keys()].sort().join(',')
    });
    return json(503, { ok: false, status: 'retryable_failure', error: 'Service unavailable' });
  }

  if (!hasContactStore(env)) {
    logEvent('error', 'contact_redis_misconfigured', requestId, false);
    return json(503, { ok: false, status: 'retryable_failure', error: 'Service unavailable' });
  }
  let limited: RateLimitResult;
  try {
    limited = await deps.rateLimit(ip);
    if (limited.reason === 'timeout') throw new Error('rate_limit_timeout');
  } catch {
    logEvent('error', 'contact_redis_error', requestId, false);
    return json(503, { ok: false, status: 'retryable_failure', error: 'Service unavailable' });
  }

  if (!limited.success) {
    const headers: Record<string, string> = {};
    if (typeof limited.reset === 'number' && Number.isFinite(limited.reset)) {
      const retryAfterSec = Math.max(1, Math.ceil((limited.reset - nowMs) / 1000));
      headers['Retry-After'] = String(retryAfterSec);
    }
    logEvent('info', 'contact_rate_limited', requestId, false);
    return json(429, { error: 'Too many requests' }, headers);
  }

  const smtp = resolveSmtpConfig(env);
  if (!smtp) {
    logEvent('error', 'contact_smtp_misconfigured', requestId, false);
    return json(503, { ok: false, status: 'retryable_failure', error: 'Service unavailable' });
  }

  const fields = mailFields(parsed.data);
  const store = deps.idempotencyStore;
  const idemKey = store ? resolveContactIdempotencyKey(request, parsed.data) : null;
  const fingerprint = contactPayloadFingerprint(parsed.data);

  let ownerId: string | null = null;

  if (idemKey && store) {
    let begin;
    try {
      begin = await beginContactIdempotency(store, {
        key: idemKey,
        fingerprint,
        requestId,
        nowMs
      });
    } catch {
      logEvent('error', 'contact_idempotency_error', requestId, false);
      return json(503, { ok: false, status: 'retryable_failure', error: 'Service unavailable' });
    }

    if (begin.kind === 'accepted') {
      logEvent('info', 'contact_idempotent_replay', requestId, true, {
        originalRequestId: begin.requestId
      });
      return json(200, {
        ok: true,
        status: 'accepted',
        requestId: begin.requestId,
        replay: true
      });
    }
    if (begin.kind === 'processing') {
      logEvent('info', 'contact_idempotent_processing', requestId, false, {
        originalRequestId: begin.requestId
      });
      return json(
        202,
        { ok: false, status: 'processing', requestId: begin.requestId },
        { 'Retry-After': String(begin.retryAfterSec) }
      );
    }
    if (begin.kind === 'conflict') {
      logEvent('info', 'contact_idempotent_conflict', requestId, false);
      return json(409, { ok: false, status: 'conflict' });
    }
    if (begin.kind === 'unknown') {
      logEvent('info', 'contact_idempotent_unknown', requestId, false, {
        originalRequestId: begin.requestId
      });
      return json(503, {
        ok: false,
        status: 'unknown',
        requestId: begin.requestId
      });
    }
    ownerId = begin.ownerId;
  }

  try {
    await deps.sendMail({ ...fields, smtp });
  } catch (error) {
    const status = isSmtpFailureBeforeDelivery(error) ? 'retryable_failure' : 'unknown';
    if (idemKey && store && ownerId) {
      await finishContactIdempotency(store, {
        key: idemKey,
        ownerId,
        status,
        requestId,
        nowMs
      }).catch(() => {});
    }
    logEvent('error', 'contact_smtp_error', requestId, false, { status });
    return json(503, { ok: false, status, requestId, error: 'Service unavailable' });
  }

  if (idemKey && store && ownerId) {
    let persisted = false;
    try {
      persisted = await finishContactIdempotency(store, {
        key: idemKey,
        ownerId,
        status: 'accepted',
        requestId,
        nowMs
      });
    } catch {
      persisted = false;
    }
    if (!persisted) {
      try {
        await finishContactIdempotency(store, {
          key: idemKey,
          ownerId,
          status: 'unknown',
          requestId,
          nowMs
        });
      } catch {
        /* ignore */
      }
      logEvent('error', 'contact_idempotency_unknown', requestId, false);
      return json(503, { ok: false, status: 'unknown', requestId });
    }
  }

  logEvent('info', 'contact_sent', requestId, true, {
    subjectLen: fields.subject.length,
    messageLen: fields.message.length
  });

  return json(200, { ok: true, status: 'accepted', requestId, replay: false });
}

export function buildContactEmailHtml(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): { html: string; text: string; mailSubject: string } {
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\n/g, '<br/>');

  const html = `
    <h2>Nueva petición — alexendros.dev</h2>
    <p><strong>Nombre:</strong> ${safeName}</p>
    <p><strong>Email / canal:</strong> ${safeEmail}</p>
    <p><strong>Motivo:</strong> ${safeSubject}</p>
    <p><strong>Detalle:</strong></p>
    <p>${safeMessage}</p>
  `;

  const text = `Nombre: ${input.name}\nEmail: ${input.email}\nMotivo: ${input.subject}\n\n${input.message}`;
  const mailSubject = sanitizeMailHeaderValue(`[alexendros.dev] ${input.subject} - ${input.name}`);
  return { html, text, mailSubject };
}
