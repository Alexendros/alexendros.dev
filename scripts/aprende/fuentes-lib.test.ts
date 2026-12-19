import { describe, expect, it, vi } from 'vitest';
import { comprobar, comprobarTodas, esAviso, esperaRetryAfter } from './fuentes-lib.ts';

const resp = (status: number, headers: Record<string, string> = {}, url = 'https://x.test/final') =>
  ({ status, url, headers: new Headers(headers) }) as unknown as Response;

const sinEspera = async () => {};

/** Reloj falso: `dormir` y las peticiones simuladas avanzan el tiempo sin esperar. */
function relojFalso() {
  let t = 0;
  return {
    reloj: () => t,
    avanzar: (ms: number) => {
      t += ms;
    },
    dormir: async (ms: number) => {
      t += ms;
    }
  };
}

const timeout = () =>
  Object.assign(new Error('The operation was aborted due to timeout'), {
    name: 'TimeoutError'
  });

describe('esperaRetryAfter', () => {
  it('interpreta segundos y fechas HTTP', () => {
    expect(esperaRetryAfter('7')).toBe(7000);
    expect(esperaRetryAfter(null)).toBeNull();
    expect(esperaRetryAfter('basura')).toBeNull();
    const ahora = Date.parse('2026-01-01T00:00:00Z');
    expect(esperaRetryAfter('Thu, 01 Jan 2026 00:00:10 GMT', ahora)).toBe(10_000);
  });
});

describe('comprobar', () => {
  it('acepta un 200 y devuelve la URL final', async () => {
    const fetchFn = vi.fn().mockResolvedValue(resp(200));
    expect(await comprobar('https://x.test/a', { fetchFn, dormir: sinEspera })).toEqual({
      ok: true,
      final: 'https://x.test/final'
    });
  });

  it('reintenta un 429 respetando Retry-After y acaba bien', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(resp(429, { 'retry-after': '3' }))
      .mockResolvedValueOnce(resp(200));
    const dormir = vi.fn(sinEspera);
    const r = await comprobar('https://x.test/a', { fetchFn, dormir });
    expect(r.ok).toBe(true);
    expect(dormir).toHaveBeenCalledWith(3000);
  });

  it('no relaja los errores reales: un 404 falla sin reintentar', async () => {
    const fetchFn = vi.fn().mockResolvedValue(resp(404));
    const r = await comprobar('https://x.test/a', { fetchFn, dormir: sinEspera });
    expect(r).toEqual({ ok: false, causa: 'http', motivo: 'HTTP 404' });
    expect(esAviso(r)).toBe(false);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('un 429 persistente tras agotar los intentos es aviso, no fuente rota', async () => {
    const fetchFn = vi.fn().mockResolvedValue(resp(429));
    const r = await comprobar('https://x.test/a', { fetchFn, dormir: sinEspera, intentos: 3 });
    expect(r).toEqual({
      ok: false,
      causa: 'limitado',
      motivo: 'limitado por el servidor (HTTP 429 persistente)'
    });
    expect(esAviso(r)).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it('con Retry-After por encima del tope no reintenta y lo deja como aviso', async () => {
    const fetchFn = vi.fn().mockResolvedValue(resp(429, { 'retry-after': '120' }));
    const dormir = vi.fn(sinEspera);
    const r = await comprobar('https://x.test/a', { fetchFn, dormir, esperaMaxMs: 60_000 });
    expect(r).toEqual({
      ok: false,
      causa: 'limitado',
      motivo: 'limitado por el servidor (Retry-After 120 s)'
    });
    expect(esAviso(r)).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(dormir).not.toHaveBeenCalled();
  });

  it('reintenta fallos de red y 5xx', async () => {
    const fetchFn = vi
      .fn()
      .mockRejectedValueOnce(new Error('ECONNRESET'))
      .mockResolvedValueOnce(resp(503))
      .mockResolvedValueOnce(resp(200));
    expect((await comprobar('https://x.test/a', { fetchFn, dormir: sinEspera })).ok).toBe(true);
  });
});

describe('comprobarTodas', () => {
  it('limita a una petición concurrente por host y paraleliza hosts distintos', async () => {
    const activas = new Map<string, number>();
    let maxPorHost = 0;
    let maxGlobal = 0;
    let global = 0;
    const fetchFn = vi.fn(async (u: string | URL | Request) => {
      const host = new URL(String(u)).host;
      activas.set(host, (activas.get(host) ?? 0) + 1);
      global++;
      maxPorHost = Math.max(maxPorHost, activas.get(host) ?? 0);
      maxGlobal = Math.max(maxGlobal, global);
      await new Promise((r) => setTimeout(r, 5));
      activas.set(host, (activas.get(host) ?? 1) - 1);
      global--;
      return resp(200);
    }) as unknown as typeof fetch;
    const urls = ['https://a.test/1', 'https://a.test/2', 'https://a.test/3', 'https://b.test/1'];
    const res = await comprobarTodas(urls, { fetchFn, dormir: sinEspera });
    expect(maxPorHost).toBe(1);
    expect(maxGlobal).toBe(2);
    expect([...res.keys()]).toEqual(urls);
  });
});

describe('plazo global y cortacircuitos', () => {
  it('termina dentro del plazo y marca lo pendiente como no comprobado', async () => {
    const r = relojFalso();
    // Un host que siempre se cuelga hasta que vence el timeout de la petición.
    let ultimoTimeout = 0;
    const timeouts: number[] = [];
    const crearTimeout = (ms: number) => {
      ultimoTimeout = ms;
      timeouts.push(ms);
      return new AbortController().signal;
    };
    const fetchFn = vi.fn(async () => {
      r.avanzar(ultimoTimeout);
      throw timeout();
    }) as unknown as typeof fetch;
    const urls = Array.from({ length: 40 }, (_, i) => `https://lento.test/${i}`);
    const res = await comprobarTodas(urls, {
      fetchFn,
      reloj: r.reloj,
      dormir: r.dormir,
      crearTimeout,
      plazoMs: 60_000,
      fallosParaCortar: 1000
    });
    // Ninguna petición pide más tiempo del que le queda al plazo.
    expect(Math.max(...timeouts)).toBeLessThanOrEqual(15_000);
    expect(timeouts.at(-1)).toBeLessThan(15_000);
    expect(r.reloj()).toBeLessThanOrEqual(60_000);
    expect([...res.keys()]).toEqual(urls);
    const causas = [...res.values()].map((x) => (x.ok ? 'ok' : x.causa));
    expect(causas.every((c) => c === 'red' || c === 'plazo')).toBe(true);
    expect(causas.at(-1)).toBe('plazo');
    expect(res.get(urls.at(-1) as string)).toMatchObject({
      motivo: 'no comprobada: plazo global agotado'
    });
  });

  it('no espera un backoff que rebasa el plazo', async () => {
    const r = relojFalso();
    const fetchFn = vi.fn().mockResolvedValue(resp(503));
    const res = await comprobar('https://x.test/a', {
      fetchFn,
      reloj: r.reloj,
      dormir: r.dormir,
      esperaBaseMs: 10_000,
      limite: 25_000
    });
    expect(res).toEqual({
      ok: false,
      causa: 'plazo',
      motivo: 'plazo global agotado (último fallo: HTTP 503)'
    });
    expect(r.reloj()).toBeLessThanOrEqual(25_000);
  });

  it('abre el cortacircuitos del host tras N fallos de red seguidos', async () => {
    const r = relojFalso();
    const fetchFn = vi.fn(async (u: string | URL | Request) => {
      if (new URL(String(u)).host === 'caido.test') throw new Error('ECONNREFUSED');
      return resp(200);
    }) as unknown as typeof fetch;
    const urls = [
      ...Array.from({ length: 6 }, (_, i) => `https://caido.test/${i}`),
      'https://bien.test/1'
    ];
    const res = await comprobarTodas(urls, {
      fetchFn,
      reloj: r.reloj,
      dormir: r.dormir,
      intentos: 2,
      fallosParaCortar: 3
    });
    // 3 URLs × 2 intentos en caido.test + 1 en bien.test.
    expect(fetchFn).toHaveBeenCalledTimes(7);
    expect(res.get('https://caido.test/2')).toMatchObject({ causa: 'red', motivo: 'ECONNREFUSED' });
    for (const i of [3, 4, 5])
      expect(res.get(`https://caido.test/${i}`)).toEqual({
        ok: false,
        causa: 'cortacircuitos',
        motivo: 'no comprobada: caido.test falló por red o timeout en 3 URLs seguidas'
      });
    expect(res.get('https://bien.test/1')?.ok).toBe(true);
  });

  it('un acierto intermedio reinicia la cuenta del cortacircuitos', async () => {
    const r = relojFalso();
    const fetchFn = vi.fn(async (u: string | URL | Request) => {
      if (String(u).endsWith('/ok')) return resp(200);
      throw new Error('ECONNRESET');
    }) as unknown as typeof fetch;
    const urls = ['https://h.test/1', 'https://h.test/ok', 'https://h.test/2', 'https://h.test/3'];
    const res = await comprobarTodas(urls, {
      fetchFn,
      reloj: r.reloj,
      dormir: r.dormir,
      intentos: 1,
      fallosParaCortar: 2
    });
    expect(fetchFn).toHaveBeenCalledTimes(4);
    expect([...res.values()].map((x) => (x.ok ? 'ok' : x.causa))).toEqual([
      'red',
      'ok',
      'red',
      'red'
    ]);
  });
});
