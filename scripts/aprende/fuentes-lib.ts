/**
 * Lógica del comprobador de fuentes del glosario de /aprende.
 * - Una sola petición a la vez por host (los hosts distintos van en paralelo).
 * - Reintenta ante 429, 5xx y fallos de red, respetando Retry-After.
 * - Un 4xx distinto de 429 es un error real y no se reintenta.
 * - Si el servidor pide esperar más que el tope (Retry-After > esperaMaxMs) o
 *   el 429 persiste, la URL queda como aviso («limitado»), no como error.
 * - Plazo global: ninguna petición ni espera pasa de él; lo pendiente se marca
 *   «no comprobada» para que el informe y el código de salida lleguen a tiempo.
 * - Cortacircuitos por host: tras N URLs seguidas con fallo de red o timeout,
 *   el resto de ese host se marca sin pedirla.
 */

/** Por qué no se dio por buena una URL. Solo `limitado` es aviso; el resto, error. */
export type Causa = 'http' | 'red' | 'limitado' | 'plazo' | 'cortacircuitos';

export type Resultado = { ok: true; final: string } | { ok: false; causa: Causa; motivo: string };

export interface Opciones {
  fetchFn?: typeof fetch;
  dormir?: (ms: number) => Promise<void>;
  /** Reloj en ms (inyectable en tests). */
  reloj?: () => number;
  /** Crea la señal de timeout de cada petición (inyectable en tests). */
  crearTimeout?: (ms: number) => AbortSignal;
  agente?: string;
  intentos?: number;
  esperaBaseMs?: number;
  esperaMaxMs?: number;
  tiempoMaxMs?: number;
  /** Instante (según `reloj`) a partir del cual no se pide ni se espera nada más. */
  limite?: number;
}

export interface OpcionesTodas extends Omit<Opciones, 'limite'> {
  pausaEntrePeticionesMs?: number;
  /** Plazo global de toda la comprobación. Por defecto, 10 min. */
  plazoMs?: number;
  /** URLs seguidas con fallo de red o timeout que abren el cortacircuitos del host. */
  fallosParaCortar?: number;
}

export const PLAZO_POR_DEFECTO_MS = 10 * 60_000;

const dormirReal = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

/** Un aviso no cuenta como fuente rota. */
export const esAviso = (r: Resultado) => !r.ok && r.causa === 'limitado';

/** Interpreta Retry-After (segundos o fecha HTTP); devuelve ms o null. */
export function esperaRetryAfter(valor: string | null, ahora = Date.now()): number | null {
  if (!valor) return null;
  const seg = Number(valor);
  if (Number.isFinite(seg) && seg >= 0) return seg * 1000;
  const fecha = Date.parse(valor);
  return Number.isNaN(fecha) ? null : Math.max(0, fecha - ahora);
}

const plazoAgotado = (ultimo: string): Resultado => ({
  ok: false,
  causa: 'plazo',
  motivo: ultimo
    ? `plazo global agotado (último fallo: ${ultimo})`
    : 'no comprobada: plazo global agotado'
});

export async function comprobar(url: string, opc: Opciones = {}): Promise<Resultado> {
  const {
    fetchFn = fetch,
    dormir = dormirReal,
    reloj = Date.now,
    crearTimeout = (ms: number) => AbortSignal.timeout(ms),
    agente = 'alexendros.dev-check-fuentes/1.0 (+https://aprende.alexendros.dev/)',
    intentos = 4,
    esperaBaseMs = 2_000,
    esperaMaxMs = 60_000,
    tiempoMaxMs = 15_000,
    limite = Number.POSITIVE_INFINITY
  } = opc;
  let ultimo = '';
  let causa: Causa = 'red';
  for (let intento = 0; intento < intentos; intento++) {
    const restante = limite - reloj();
    if (restante <= 0) return plazoAgotado(ultimo);
    let espera = esperaBaseMs * 2 ** intento;
    try {
      const r = await fetchFn(url, {
        redirect: 'follow',
        headers: { 'User-Agent': agente },
        signal: crearTimeout(Math.min(tiempoMaxMs, restante))
      });
      if (r.status < 400) return { ok: true, final: r.url };
      ultimo = `HTTP ${r.status}`;
      causa = r.status === 429 ? 'limitado' : 'http';
      const reintentable = r.status === 429 || r.status >= 500;
      if (!reintentable) return { ok: false, causa, motivo: ultimo };
      const ra = esperaRetryAfter(r.headers.get('retry-after'), reloj());
      if (ra !== null) {
        // Reintentar antes de lo pedido solo produciría otro 429.
        if (ra > esperaMaxMs)
          return {
            ok: false,
            causa: 'limitado',
            motivo: `limitado por el servidor (Retry-After ${Math.ceil(ra / 1000)} s)`
          };
        espera = ra;
      }
    } catch (e) {
      ultimo = e instanceof Error ? e.message : String(e);
      causa = 'red';
    }
    if (intento < intentos - 1) {
      const pausa = Math.min(espera, esperaMaxMs);
      if (reloj() + pausa >= limite) return plazoAgotado(ultimo);
      await dormir(pausa);
    }
  }
  if (causa === 'limitado')
    return { ok: false, causa, motivo: 'limitado por el servidor (HTTP 429 persistente)' };
  return { ok: false, causa, motivo: ultimo };
}

/** Comprueba todas las URLs: serie por host, hosts en paralelo. Conserva el orden de entrada. */
export async function comprobarTodas(
  urls: readonly string[],
  opc: OpcionesTodas = {}
): Promise<Map<string, Resultado>> {
  const {
    pausaEntrePeticionesMs = 500,
    dormir = dormirReal,
    reloj = Date.now,
    plazoMs = PLAZO_POR_DEFECTO_MS,
    fallosParaCortar = 3
  } = opc;
  const limite = reloj() + plazoMs;
  const porHost = new Map<string, string[]>();
  for (const u of urls) {
    const host = new URL(u).host;
    porHost.set(host, [...(porHost.get(host) ?? []), u]);
  }
  const res = new Map<string, Resultado>();
  await Promise.all(
    [...porHost.entries()].map(async ([host, lista]) => {
      let fallosRed = 0;
      for (const [i, u] of lista.entries()) {
        if (fallosRed >= fallosParaCortar) {
          res.set(u, {
            ok: false,
            causa: 'cortacircuitos',
            motivo: `no comprobada: ${host} falló por red o timeout en ${fallosRed} URLs seguidas`
          });
          continue;
        }
        if (i > 0 && pausaEntrePeticionesMs) {
          if (reloj() + pausaEntrePeticionesMs >= limite) {
            res.set(u, plazoAgotado(''));
            continue;
          }
          await dormir(pausaEntrePeticionesMs);
        }
        const r = await comprobar(u, { ...opc, dormir, reloj, limite });
        fallosRed = !r.ok && r.causa === 'red' ? fallosRed + 1 : 0;
        res.set(u, r);
      }
    })
  );
  return new Map(urls.map((u) => [u, res.get(u) as Resultado]));
}
