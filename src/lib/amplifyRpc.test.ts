import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();
const createClient = vi.fn(() => ({ rpc }));
const fromNodeProviderChain = vi.fn(() => 'credenciales');

vi.mock('@aws-amplifygen3/backend-client-js', () => ({ createClient }));
vi.mock('@aws-sdk/credential-providers', () => ({ fromNodeProviderChain }));

async function loadFresh() {
  vi.resetModules();
  return import('./amplifyStore');
}

describe('amplifyRpc y amplifyBackendUrl', () => {
  beforeEach(() => {
    rpc.mockReset();
    createClient.mockClear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('sin destino Amplify en el build no crea cliente', async () => {
    vi.stubEnv('AMPLIFY_BACKEND_URL', 'https://backend.test');
    const { amplifyRpc } = await loadFresh();
    await expect(amplifyRpc()).resolves.toBeNull();
    vi.stubGlobal('__DEPLOY_TARGET__', 'vercel');
    await expect(amplifyRpc()).resolves.toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it('en Amplify sin URL del backend devuelve null', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.stubEnv('AMPLIFY_BACKEND_URL', '');
    const { amplifyRpc, amplifyBackendUrl } = await loadFresh();
    expect(amplifyBackendUrl()).toBeUndefined();
    await expect(amplifyRpc()).resolves.toBeNull();
  });

  it('crea el cliente firmado una sola vez y reenvía data y error', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.stubEnv('AMPLIFY_BACKEND_URL', 'https://backend.test');
    const { amplifyRpc } = await loadFresh();
    const first = await amplifyRpc();
    const second = await amplifyRpc();
    expect(first).not.toBeNull();
    expect(second).toBe(first);
    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient).toHaveBeenCalledWith('https://backend.test', {
      awsCredentialsProvider: 'credenciales'
    });
    rpc.mockResolvedValueOnce({ data: { ok: 1 }, error: null, extra: 'x' });
    await expect(first!('fn', { a: 1 })).resolves.toEqual({ data: { ok: 1 }, error: null });
    expect(rpc).toHaveBeenCalledWith('fn', { a: 1 });
  });
});
