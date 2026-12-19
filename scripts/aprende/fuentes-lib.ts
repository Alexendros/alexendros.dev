/**
 * Lógica del comprobador de fuentes del glosario de /aprende.
 * - Una sola petición a la vez por host (los hosts distintos van en paralelo).
 * - Reintenta ante 429, 5xx y fallos de red, respetando Retry-After.
 * - Un 4xx distinto de 429 es un error real y no se reintenta.
 */

export type Resultado = { ok: true; final: string } | { ok: false; motivo: string };

export interface Opciones {
  fetchFn?: typeof fetch;
  dormir?: (ms: number) => Promise<void>;
  agente?: string;
  intentos?: number;
  esperaBaseMs?: number;
  esperaMaxMs?: number;
  tiempoMaxMs?: number;
}

const dormirReal = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

/** Interpreta Retry-After (segundos o fecha HTTP); devuelve ms o null. */
export function esperaRetryAfter(valor: string | null, ahora = Date.now()): number | null {
  if (!valor) return null;
  const seg = Number(valor);
  if (Number.isFinite(seg) && seg >= 0) return seg * 1000;
  const fecha = Date.parse(valor);
  return Number.isNaN(fecha) ? null : Math.max(0, fecha - ahora);
}

export async function comprobar(url: string, opc: Opciones = {}): Promise<Resultado> {
  const {
    fetchFn = fetch,
    dormir = dormirReal,
    agente = 'alexendros.dev-check-fuentes/1.0 (+https://aprende.alexendros.dev/)',
    intentos = 4,
    esperaBaseMs = 2_000,
    esperaMaxMs = 60_000,
    tiempoMaxMs = 15_000
  } = opc;
  let ultimo = '';
  for (let intento = 0; intento < intentos; intento++) {
    let espera = esperaBaseMs * 2 ** intento;
    try {
      const r = await fetchFn(url, {
        redirect: 'follow',
        headers: { 'User-Agent': agente },
        signal: AbortSignal.timeout(tiempoMaxMs)
      });
      if (r.status < 400) return { ok: true, final: r.url };
      ultimo = `HTTP ${r.status}`;
      const reintentable = r.status === 429 || r.status >= 500;
      if (!reintentable) return { ok: false, motivo: ultimo };
      const ra = esperaRetryAfter(r.headers.get('retry-after'));
      if (ra !== null) espera = ra;
    } catch (e) {
      ultimo = e instanceof Error ? e.message : String(e);
    }
    if (intento < intentos - 1) await dormir(Math.min(espera, esperaMaxMs));
  }
  return { ok: false, motivo: ultimo };
}

/** Comprueba todas las URLs: serie por host, hosts en paralelo. Conserva el orden de entrada. */
export async function comprobarTodas(
  urls: readonly string[],
  opc: Opciones & { pausaEntrePeticionesMs?: number } = {}
): Promise<Map<string, Resultado>> {
  const { pausaEntrePeticionesMs = 500, dormir = dormirReal } = opc;
  const porHost = new Map<string, string[]>();
  for (const u of urls) {
    const host = new URL(u).host;
    porHost.set(host, [...(porHost.get(host) ?? []), u]);
  }
  const res = new Map<string, Resultado>();
  await Promise.all(
    [...porHost.values()].map(async (lista) => {
      for (const [i, u] of lista.entries()) {
        if (i > 0 && pausaEntrePeticionesMs) await dormir(pausaEntrePeticionesMs);
        res.set(u, await comprobar(u, opc));
      }
    })
  );
  return new Map(urls.map((u) => [u, res.get(u) as Resultado]));
}
