import { describe, expect, it, vi } from 'vitest';
import { comprobar, comprobarTodas, esperaRetryAfter } from './fuentes-lib.ts';

const resp = (status: number, headers: Record<string, string> = {}, url = 'https://x.test/final') =>
  ({ status, url, headers: new Headers(headers) }) as unknown as Response;

const sinEspera = async () => {};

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
    expect(r).toEqual({ ok: false, motivo: 'HTTP 404' });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('falla si el 429 persiste tras agotar los intentos', async () => {
    const fetchFn = vi.fn().mockResolvedValue(resp(429));
    const r = await comprobar('https://x.test/a', { fetchFn, dormir: sinEspera, intentos: 3 });
    expect(r).toEqual({ ok: false, motivo: 'HTTP 429' });
    expect(fetchFn).toHaveBeenCalledTimes(3);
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
