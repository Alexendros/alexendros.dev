/**
 * Envío directo a Umami Cloud (`POST /api/send`), sin cargar su script: no hay
 * script de terceros (script-src sigue en 'self'), solo un origen en connect-src.
 * Umami no usa cookies ni identificadores persistentes; aun así, `track()` solo
 * llama aquí con consentimiento de analítica (decisión 0035).
 *
 * Se activa con `PUBLIC_UMAMI_WEBSITE_ID` (build); sin la variable no envía nada.
 */

/** Ingesta de Umami Cloud (también en src/content/processors.ts para la CSP). */
export const UMAMI_ORIGIN = 'https://gateway.umami.is';
export const UMAMI_ENDPOINT = `${UMAMI_ORIGIN}/api/send`;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

export type UmamiData = Record<string, string | number | boolean | null | undefined>;

export function umamiWebsiteId(): string {
  const raw = import.meta.env.PUBLIC_UMAMI_WEBSITE_ID as string | undefined;
  return String(raw ?? '').trim();
}

/** Ruta + solo los parámetros UTM (Umami los usa para campañas); nada más de la query. */
export function umamiUrl(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  const kept = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) kept.set(key, value.slice(0, 100));
  }
  const query = kept.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** Quita null/undefined: Umami solo guarda valores definidos. */
export function cleanData(data: UmamiData): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    out[key] = typeof value === 'string' ? value.slice(0, 200) : value;
  }
  return out;
}

/**
 * Cuerpo de `/api/send`. `name` vacío = visita de página (pageview); con nombre,
 * evento personalizado con sus propiedades.
 */
export function umamiPayload(
  website: string,
  name: string | null,
  data: UmamiData,
  env: {
    hostname: string;
    pathname: string;
    search: string;
    referrer: string;
    title: string;
    language: string;
    screen: string;
  }
) {
  const payload: Record<string, unknown> = {
    website,
    hostname: env.hostname,
    url: umamiUrl(env.pathname, env.search),
    referrer: env.referrer,
    title: env.title,
    language: env.language,
    screen: env.screen
  };
  if (name) {
    payload.name = name;
    const clean = cleanData(data);
    if (Object.keys(clean).length) payload.data = clean;
  }
  return { type: 'event', payload };
}

/** Envía un pageview (`name` null) o un evento. Silencioso ante cualquier fallo. */
export function sendUmami(name: string | null, data: UmamiData = {}): void {
  const website = umamiWebsiteId();
  if (!website || typeof window === 'undefined' || typeof fetch !== 'function') return;
  const body = umamiPayload(website, name, data, {
    hostname: window.location.hostname,
    pathname: window.location.pathname,
    search: window.location.search,
    referrer: document.referrer,
    title: document.title,
    language: navigator.language,
    screen: `${window.screen.width}x${window.screen.height}`
  });
  try {
    void fetch(UMAMI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: 'omit',
      mode: 'cors'
    }).catch(() => undefined);
  } catch {
    // Sin red o bloqueado: la medición es opcional.
  }
}
