// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type ConsentModule = typeof import('./consent');

async function load(): Promise<ConsentModule> {
  vi.resetModules();
  return import('./consent');
}

function setCookie(value: unknown) {
  document.cookie = `consent_v1=${encodeURIComponent(
    typeof value === 'string' ? value : JSON.stringify(value)
  )}; path=/`;
}

function clearCookies() {
  for (const entry of document.cookie.split('; ')) {
    const name = entry.split('=')[0];
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

describe('consentimiento con cookie real (happy-dom)', () => {
  beforeEach(() => {
    vi.stubEnv('PUBLIC_COOKIE_CONSENT_VERSION', '3');
    clearCookies();
    localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('lee la cookie del CMP (categories, revision, consentTimestamp)', async () => {
    setCookie({
      categories: ['necessary', 'analytics', 7],
      revision: 3,
      consentTimestamp: new Date().toISOString()
    });
    const { readConsent, hasConsent } = await load();
    expect(readConsent()).toMatchObject({ necessary: true, analytics: true, version: 3 });
    expect(hasConsent('analytics')).toBe(true);
  });

  it('acepta el formato propio {analytics, timestamp, version}', async () => {
    setCookie({ analytics: true, timestamp: new Date().toISOString(), version: 3 });
    const { hasConsent } = await load();
    expect(hasConsent('analytics')).toBe(true);
  });

  it('revisión distinta del CMP invalida el consentimiento', async () => {
    setCookie({
      categories: ['analytics'],
      revision: 2,
      consentTimestamp: new Date().toISOString()
    });
    const { readConsent } = await load();
    expect(readConsent()).toBeNull();
  });

  it('caduca a los 365 días', async () => {
    const hace = new Date(Date.now() - 366 * 86_400_000).toISOString();
    setCookie({ categories: ['analytics'], revision: 3, consentTimestamp: hace });
    const { hasConsent } = await load();
    expect(hasConsent('analytics')).toBe(false);
  });

  it('fecha ilegible cuenta como caducada', async () => {
    setCookie({ analytics: true, timestamp: 'ayer', version: 3 });
    const { readConsent } = await load();
    expect(readConsent()).toBeNull();
  });

  it('RGPD: cookies rotas o con otra forma nunca dan consentimiento de analítica', async () => {
    for (const raw of ['{roto', 'null', '"texto"', '[]', JSON.stringify({ analytics: true })]) {
      clearCookies();
      setCookie(raw);
      const { hasConsent } = await load();
      expect(hasConsent('analytics'), raw).toBe(false);
      expect(hasConsent('necessary')).toBe(true);
    }
  });

  it('limpia el resto heredado en localStorage y tolera que lance', async () => {
    localStorage.setItem('consent_v1', 'viejo');
    const { readConsent } = await load();
    readConsent();
    expect(localStorage.getItem('consent_v1')).toBeNull();
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(() => readConsent()).not.toThrow();
  });

  it('el estado en memoria caduca también', async () => {
    vi.useFakeTimers();
    const { writeConsent, hasConsent } = await load();
    writeConsent(['necessary', 'analytics']);
    expect(hasConsent('analytics')).toBe(true);
    vi.setSystemTime(Date.now() + 366 * 86_400_000);
    expect(hasConsent('analytics')).toBe(false);
  });

  it('avisa a los oyentes y permite darse de baja', async () => {
    const { writeConsent, onConsentUpdate } = await load();
    const oyente = vi.fn();
    const baja = onConsentUpdate(oyente);
    writeConsent(['necessary', 'analytics']);
    expect(oyente).toHaveBeenCalledWith(expect.objectContaining({ analytics: true, version: 3 }));
    baja();
    writeConsent(['necessary']);
    expect(oyente).toHaveBeenCalledTimes(1);
  });

  it('clearConsent olvida el estado en memoria', async () => {
    const { writeConsent, clearConsent, readConsent } = await load();
    writeConsent(['analytics']);
    clearConsent();
    expect(readConsent()).toBeNull();
  });

  it('versión inválida en el entorno cae a 1', async () => {
    vi.stubEnv('PUBLIC_COOKIE_CONSENT_VERSION', 'abc');
    const { consentVersion } = await load();
    expect(consentVersion()).toBe(1);
  });
});
