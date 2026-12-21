// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type RunConfig = {
  revision: number;
  cookie: { name: string; expiresAfterDays: number; sameSite: string };
  guiOptions: { consentModal: { equalWeightButtons: boolean } };
  categories: Record<string, { enabled?: boolean; readOnly?: boolean }>;
  language: {
    translations: {
      es: {
        consentModal: { description: string };
        preferencesModal: { sections: Array<{ description: string }> };
      };
    };
  };
  onFirstConsent: (arg: { cookie: { categories?: unknown } }) => void;
  onChange: (arg: { cookie: { categories?: unknown }; changedCategories: string[] }) => void;
};

const h = vi.hoisted(() => ({
  run: vi.fn<(config: unknown) => Promise<void>>(async () => {}),
  showPreferences: vi.fn(),
  writeConsent: vi.fn()
}));

vi.mock('vanilla-cookieconsent', () => ({ run: h.run, showPreferences: h.showPreferences }));
vi.mock('../lib/tracking/consent', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/tracking/consent')>()),
  writeConsent: h.writeConsent
}));

async function load() {
  vi.resetModules();
  return import('./cookieBanner');
}

function config(): RunConfig {
  return h.run.mock.calls.at(-1)![0] as RunConfig;
}

describe('initCookieBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('PUBLIC_COOKIE_CONSENT_VERSION', '3');
    delete document.documentElement.dataset.cmpReady;
    document.documentElement.className = '';
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('configura el CMP con cookie consent_v1, 365 días, revisión 3 y botones de igual peso', async () => {
    const { initCookieBanner } = await load();
    initCookieBanner();
    initCookieBanner();
    expect(h.run).toHaveBeenCalledTimes(1);
    const c = config();
    expect(c.revision).toBe(3);
    expect(c.cookie).toMatchObject({ name: 'consent_v1', expiresAfterDays: 365, sameSite: 'Lax' });
    expect(c.guiOptions.consentModal.equalWeightButtons).toBe(true);
    expect(c.categories.necessary).toEqual({ enabled: true, readOnly: true });
    expect(c.categories.analytics?.enabled).toBeUndefined();
    const banner = c.language.translations.es.consentModal.description;
    expect(banner).toContain('Umami Cloud');
    expect(banner).toContain('Vercel Analytics');
    expect(banner).toContain('Vercel Speed Insights');
    expect(banner).toContain('de dónde llegaste');
    expect(banner).not.toMatch(/GA4|GTM|Meta/);
    await Promise.resolve();
    expect(document.documentElement.dataset.cmpReady).toBe('true');
  });

  it('en Amplify el aviso nombra Umami y el origen de la visita, no las herramientas de Vercel', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    const { initCookieBanner } = await load();
    initCookieBanner();
    const banner = config().language.translations.es.consentModal.description;
    const prefs = config().language.translations.es.preferencesModal.sections[2]!.description;
    expect(banner).toContain('Umami Cloud');
    expect(banner).toContain('de dónde llegaste');
    expect(banner).not.toContain('Vercel Analytics');
    expect(banner).not.toContain('Speed Insights');
    expect(prefs).toContain('Umami Cloud');
    expect(prefs).not.toContain('Vercel Analytics');
    vi.unstubAllGlobals();
  });

  it('traduce las categorías de la cookie y descarta las desconocidas', async () => {
    const { initCookieBanner } = await load();
    initCookieBanner();
    config().onFirstConsent({ cookie: { categories: ['necessary', 'marketing', 'analytics'] } });
    expect(h.writeConsent).toHaveBeenLastCalledWith(['necessary', 'analytics']);
    config().onFirstConsent({ cookie: {} });
    expect(h.writeConsent).toHaveBeenLastCalledWith([]);
  });

  it('retirar la analítica recarga la página; concederla no', async () => {
    const reload = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, reload } as Location);
    const { initCookieBanner } = await load();
    initCookieBanner();
    config().onChange({
      cookie: { categories: ['necessary', 'analytics'] },
      changedCategories: ['analytics']
    });
    expect(reload).not.toHaveBeenCalled();
    config().onChange({ cookie: { categories: ['necessary'] }, changedCategories: ['analytics'] });
    expect(reload).toHaveBeenCalledTimes(1);
    expect(h.writeConsent).toHaveBeenLastCalledWith(['necessary']);
  });

  it('el enlace «Configurar cookies» abre las preferencias', async () => {
    document.body.innerHTML =
      '<a href="/cookies/" data-cc="show-preferencesModal"><span>Cookies</span></a>';
    const { initCookieBanner } = await load();
    initCookieBanner();
    await Promise.resolve();
    document.documentElement.classList.add('show--preferences');
    const evento = new MouseEvent('click', { bubbles: true, cancelable: true });
    document.querySelector('span')!.dispatchEvent(evento);
    // Cada carga del módulo en este fichero deja su oyente en document: basta con que abra.
    expect(h.showPreferences).toHaveBeenCalled();
    expect(evento.defaultPrevented).toBe(true);
  });

  it('si el CMP falla, lo registra y permite reintentar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    h.run.mockRejectedValueOnce(new Error('sin red'));
    const { initCookieBanner } = await load();
    initCookieBanner();
    await new Promise((r) => setTimeout(r, 0));
    expect(console.error).toHaveBeenCalled();
    expect(document.documentElement.dataset.cmpReady).toBeUndefined();
    initCookieBanner();
    expect(h.run).toHaveBeenCalledTimes(2);
  });
});
