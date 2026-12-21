import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createRedisContactIdempotencyStore,
  type ContactIdempotencyRecord
} from './contactIdempotency';
import {
  CSP_SIGNAL_KEYS_SET,
  CSP_SIGNAL_MAX_KEYS,
  CSP_SIGNAL_WINDOW_SECONDS,
  createRedisCspSignalStore,
  signalBudgetFields
} from './cspSignals';
import { readBodyWithLimit } from './readBodyWithLimit';

const record: ContactIdempotencyRecord = {
  status: 'processing',
  fingerprint: 'f',
  ownerId: 'o1',
  requestId: 'r1',
  leaseExpiresAt: 1,
  resultExpiresAt: 2
};

function fakeRedis(getValue: unknown) {
  return {
    get: vi.fn(async () => getValue),
    eval: vi.fn(async () => 1),
    set: vi.fn(async (): Promise<unknown> => 'OK')
  };
}

describe('createRedisContactIdempotencyStore', () => {
  it('get: interpreta JSON, objetos y descarta lo que no es un registro', async () => {
    expect(
      await createRedisContactIdempotencyStore(fakeRedis(JSON.stringify(record))).get('k')
    ).toEqual(record);
    expect(await createRedisContactIdempotencyStore(fakeRedis(record)).get('k')).toEqual(record);
    for (const raw of [null, undefined, '{roto', 42, true]) {
      expect(await createRedisContactIdempotencyStore(fakeRedis(raw)).get('k')).toBeNull();
    }
  });

  it('tryCreate: escribe con NX y caducidad, y devuelve si se creó', async () => {
    const redis = fakeRedis(null);
    const store = createRedisContactIdempotencyStore(redis);
    expect(await store.tryCreate('k', record, 90)).toBe(true);
    expect(redis.set).toHaveBeenCalledWith('k', JSON.stringify(record), { nx: true, ex: 90 });
    redis.set.mockResolvedValueOnce(null);
    expect(await store.tryCreate('k', record, 90)).toBe(false);
  });

  it('compareAndSet: pasa dueño, estado, registro y TTL; solo 1 cuenta como éxito', async () => {
    const redis = fakeRedis(null);
    const store = createRedisContactIdempotencyStore(redis);
    const next = { ...record, status: 'accepted' as const };
    expect(await store.compareAndSet('k', record, next, 60)).toBe(true);
    expect(redis.eval).toHaveBeenCalledWith(
      expect.any(String),
      ['k'],
      ['o1', 'processing', JSON.stringify(next), '60']
    );
    redis.eval.mockResolvedValueOnce(0);
    expect(await store.compareAndSet('k', record, next, 60)).toBe(false);
  });
});

describe('createRedisCspSignalStore', () => {
  it('incrementa con la ventana, el tope de claves y los campos de la disposición', async () => {
    const evaluate = vi.fn(async (): Promise<[number, number]> => [3, 0]);
    const store = createRedisCspSignalStore(evaluate);
    await expect(store.increment('script-src', 'enforce')).resolves.toEqual({
      count: 3,
      overflow: false
    });
    const fields = signalBudgetFields('enforce');
    expect(evaluate).toHaveBeenCalledWith(
      expect.any(String),
      [CSP_SIGNAL_KEYS_SET],
      [
        'script-src',
        String(CSP_SIGNAL_WINDOW_SECONDS),
        String(CSP_SIGNAL_MAX_KEYS),
        fields.overflow,
        fields.size
      ]
    );
    evaluate.mockResolvedValueOnce([0, 1]);
    await expect(store.increment('x', 'report')).resolves.toEqual({ count: 0, overflow: true });
  });
});

function streamRequest(chunks: Uint8Array[], failAfter?: number): Request {
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (failAfter !== undefined && i === failAfter) {
        controller.error(new Error('corte'));
        return;
      }
      if (i < chunks.length) controller.enqueue(chunks[i++]!);
      else controller.close();
    }
  });
  return new Request('https://x.test', { method: 'POST', body, duplex: 'half' } as RequestInit);
}

describe('readBodyWithLimit', () => {
  afterEach(() => vi.restoreAllMocks());
  const enc = new TextEncoder();

  it('sin cuerpo devuelve texto vacío', async () => {
    await expect(readBodyWithLimit(new Request('https://x.test'), 10)).resolves.toEqual({
      ok: true,
      text: ''
    });
  });

  it('une trozos (también multibyte partidos) y respeta el límite exacto', async () => {
    const bytes = enc.encode('añ€');
    const req = streamRequest([bytes.slice(0, 2), new Uint8Array(0), bytes.slice(2)]);
    await expect(readBodyWithLimit(req, bytes.byteLength)).resolves.toEqual({
      ok: true,
      text: 'añ€'
    });
  });

  it('corta al superar el límite a mitad de stream', async () => {
    const req = streamRequest([enc.encode('12345'), enc.encode('67890'), enc.encode('nunca')]);
    await expect(readBodyWithLimit(req, 8)).resolves.toEqual({ ok: false, reason: 'too_large' });
  });

  it('distingue un error de lectura', async () => {
    const req = streamRequest([enc.encode('hola')], 1);
    await expect(readBodyWithLimit(req, 100)).resolves.toEqual({ ok: false, reason: 'read_error' });
  });
});
