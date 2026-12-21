import { describe, expect, it, vi } from 'vitest';
import {
  AmplifyStoreError,
  createAmplifyContactIdempotencyStore,
  createAmplifyCspSignalStore,
  createAmplifyRateLimiter,
  rateLimitSubject,
  type RpcCaller
} from './amplifyStore';
import { CSP_SIGNAL_MAX_KEYS, CSP_SIGNAL_WINDOW_SECONDS } from './cspSignals';
import type { ContactIdempotencyRecord } from './contactIdempotency';

function rpcReturning(data: unknown, error: unknown = null) {
  return vi.fn<RpcCaller>(async () => ({ data, error }));
}

const record: ContactIdempotencyRecord = {
  status: 'processing',
  fingerprint: 'f',
  ownerId: 'o1',
  requestId: 'r1',
  leaseExpiresAt: 1,
  resultExpiresAt: 2
};

describe('amplifyStore', () => {
  it('cifra la IP: el sujeto del límite es su SHA-256', () => {
    expect(rateLimitSubject('198.51.100.10')).toMatch(/^[0-9a-f]{64}$/);
    expect(rateLimitSubject('198.51.100.10')).not.toContain('198');
    expect(rateLimitSubject('198.51.100.10')).toBe(rateLimitSubject('198.51.100.10'));
  });

  it('el límite llama a rate_limit_hit con cubo, cupo y ventana', async () => {
    const rpc = rpcReturning({ success: false, reset: 1_700_000_060_000 });
    const limit = createAmplifyRateLimiter(rpc, { bucket: 'contact', limit: 3, windowSeconds: 60 });
    await expect(limit('198.51.100.10')).resolves.toEqual({
      success: false,
      reset: 1_700_000_060_000
    });
    expect(rpc).toHaveBeenCalledWith('rate_limit_hit', {
      p_bucket: 'contact',
      p_subject: rateLimitSubject('198.51.100.10'),
      p_limit: 3,
      p_window_seconds: 60
    });
  });

  it('un error o una respuesta sin forma lanzan: el handler responde 503', async () => {
    const limitErr = createAmplifyRateLimiter(rpcReturning(null, { code: 'X' }), {
      bucket: 'contact',
      limit: 3,
      windowSeconds: 60
    });
    await expect(limitErr('1.1.1.1')).rejects.toBeInstanceOf(AmplifyStoreError);
    const limitBad = createAmplifyRateLimiter(rpcReturning({}), {
      bucket: 'contact',
      limit: 3,
      windowSeconds: 60
    });
    await expect(limitBad('1.1.1.1')).rejects.toBeInstanceOf(AmplifyStoreError);
  });

  it('idempotencia: get acepta objeto o JSON y null', async () => {
    await expect(
      createAmplifyContactIdempotencyStore(rpcReturning(record)).get('k')
    ).resolves.toEqual(record);
    await expect(
      createAmplifyContactIdempotencyStore(rpcReturning(JSON.stringify(record))).get('k')
    ).resolves.toEqual(record);
    await expect(
      createAmplifyContactIdempotencyStore(rpcReturning(null)).get('k')
    ).resolves.toBeNull();
    await expect(
      createAmplifyContactIdempotencyStore(rpcReturning('{roto')).get('k')
    ).resolves.toBeNull();
  });

  it('idempotencia: tryCreate y compareAndSet pasan propietario y estado esperados', async () => {
    const rpc = rpcReturning(true);
    const store = createAmplifyContactIdempotencyStore(rpc);
    await expect(store.tryCreate('k', record, 600)).resolves.toBe(true);
    expect(rpc).toHaveBeenLastCalledWith('contact_idempotency_try_create', {
      p_key: 'k',
      p_record: record,
      p_ttl_seconds: 600
    });
    const next = { ...record, status: 'accepted' as const };
    await expect(store.compareAndSet('k', record, next, 600)).resolves.toBe(true);
    expect(rpc).toHaveBeenLastCalledWith('contact_idempotency_compare_and_set', {
      p_key: 'k',
      p_expected_owner: 'o1',
      p_expected_status: 'processing',
      p_record: next,
      p_ttl_seconds: 600
    });
    await expect(
      createAmplifyContactIdempotencyStore(rpcReturning(false)).tryCreate('k', record, 600)
    ).resolves.toBe(false);
  });

  it('CSP: incrementa con el cupo y los campos de la disposición', async () => {
    const rpc = rpcReturning({ count: 25, overflow: true });
    const store = createAmplifyCspSignalStore(rpc);
    await expect(store.increment('cand', 'enforce')).resolves.toEqual({
      count: 25,
      overflow: true
    });
    expect(rpc).toHaveBeenCalledWith('csp_signal_increment', {
      p_field: 'cand',
      p_window_seconds: CSP_SIGNAL_WINDOW_SECONDS,
      p_max_keys: CSP_SIGNAL_MAX_KEYS,
      p_overflow_field: 'overflow:enforce',
      p_size_field: 'size:enforce'
    });
    await expect(
      createAmplifyCspSignalStore(rpcReturning({ count: 'x' })).increment('c', 'report')
    ).rejects.toBeInstanceOf(AmplifyStoreError);
  });
});
