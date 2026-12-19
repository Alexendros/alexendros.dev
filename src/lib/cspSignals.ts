/** Agregación operativa de violaciones CSP (contadores + alerta por umbral). */

export const CSP_SIGNAL_WINDOW_SECONDS = 3_600;
export const CSP_SIGNAL_ALERT_THRESHOLD = 25;
export const CSP_SIGNAL_MAX_KEYS = 50;
export const CSP_SIGNAL_PREFIX = 'alexendros:csp-signal';
export const CSP_REPORT_ANON_IP = 'anon:csp-report';
export const CSP_SIGNAL_OVERFLOW_KEY = 'overflow';
export const CSP_SIGNAL_KEYS_SET = `${CSP_SIGNAL_PREFIX}:window:v3`;

export type CspSignalSummary = {
  'violated-directive'?: string;
  'blocked-uri'?: string;
  'document-uri'?: string;
  /** `enforce` = bloqueado por la política efectiva; `report` = candidata Report-Only. */
  disposition?: string;
};

export type CspSignalStore = {
  /** Cupo de claves y campo de desbordamiento propios de cada disposición. */
  increment: (
    candidate: string,
    disposition: string
  ) => Promise<{ count: number; overflow: boolean }>;
};

/** Campos del hash por disposición: el ruido de una no consume el cupo de otra. */
export function signalBudgetFields(disposition: string): { size: string; overflow: string } {
  const d = sanitizeSegment(disposition);
  return { size: `size:${d}`, overflow: `${CSP_SIGNAL_OVERFLOW_KEY}:${d}` };
}

const INCREMENT_SIGNAL = `
local key = KEYS[1]
local seconds = tonumber(ARGV[2])
local now = tonumber(redis.call('TIME')[1])
local window = math.floor(now / seconds)
if redis.call('HGET', key, 'window') ~= tostring(window) then
  redis.call('DEL', key)
  redis.call('HSET', key, 'window', window)
  redis.call('EXPIREAT', key, (window + 1) * seconds)
end

local field = ARGV[1]
local overflow = 0
if redis.call('HEXISTS', key, field) == 0 then
  local size = tonumber(redis.call('HGET', key, ARGV[5]) or '0')
  if size >= tonumber(ARGV[3]) then
    field = ARGV[4]
    overflow = 1
  else
    redis.call('HINCRBY', key, ARGV[5], 1)
  end
end
return {redis.call('HINCRBY', key, field, 1), overflow}
`;

export function createRedisCspSignalStore(
  evaluate: (script: string, keys: string[], args: string[]) => Promise<[number, number]>
): CspSignalStore {
  return {
    async increment(candidate, disposition) {
      const fields = signalBudgetFields(disposition);
      const [count, overflow] = await evaluate(
        INCREMENT_SIGNAL,
        [CSP_SIGNAL_KEYS_SET],
        [
          candidate,
          String(CSP_SIGNAL_WINDOW_SECONDS),
          String(CSP_SIGNAL_MAX_KEYS),
          fields.overflow,
          fields.size
        ]
      );
      return { count, overflow: overflow === 1 };
    }
  };
}

export type CspSignalAlert = {
  /** `enforce`, `report` o `desconocida` si el navegador no la envía. */
  disposition: string;
  directive: string;
  origin: string;
  count: number;
};

export type CspSignalDeps = {
  store: CspSignalStore;
  sendAlert: (alert: CspSignalAlert) => Promise<void>;
};

function sanitizeSegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.:_/-]+/g, '_')
    .slice(0, 120);
}

/** Origen de blocked-uri sin path ni query; fallback acotado si no es URL. */
export function blockedOrigin(blockedUri: string | undefined): string {
  if (!blockedUri?.trim()) return 'unknown';
  const raw = blockedUri.trim();
  try {
    return new URL(raw).origin;
  } catch {
    return raw.slice(0, 64);
  }
}

/** Disposición normalizada: los bloqueos reales y la candidata cuentan por separado. */
export function signalDisposition(value: string | undefined): string {
  return value === 'enforce' || value === 'report' ? value : 'desconocida';
}

export function signalCounterKey(
  directive: string,
  origin: string,
  disposition = 'desconocida'
): string {
  return `${CSP_SIGNAL_PREFIX}:v:${sanitizeSegment(disposition)}:${sanitizeSegment(directive)}:${sanitizeSegment(origin)}`;
}

/**
 * Incrementa el contador de la violación. Al cruzar el umbral envía un aviso
 * (una vez por ventana). Fallos de store/correo se tragan: el colector sigue en 204.
 */
export async function recordCspViolation(
  summary: CspSignalSummary,
  deps: CspSignalDeps
): Promise<{ count: number; alerted: boolean } | null> {
  const directive = summary['violated-directive']?.trim();
  if (!directive) return null;
  const origin = blockedOrigin(summary['blocked-uri']);
  const disposition = signalDisposition(summary.disposition);

  try {
    const { count, overflow } = await deps.store.increment(
      signalCounterKey(directive, origin, disposition),
      disposition
    );
    if (count !== CSP_SIGNAL_ALERT_THRESHOLD) return { count, alerted: false };

    await deps.sendAlert({
      disposition,
      directive: overflow ? 'overflow' : directive,
      origin: overflow ? 'agrupado' : origin,
      count
    });
    return { count, alerted: true };
  } catch {
    return null;
  }
}
