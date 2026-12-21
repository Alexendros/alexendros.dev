// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const consent = vi.hoisted(() => ({ analytics: false }));
vi.mock('./consent', () => ({ hasConsent: () => consent.analytics }));

import { ATTRIBUTION_STORAGE_KEY, attributionFrom, currentAttribution } from './attribution';

describe('attributionFrom: referentes', () => {
  it('usa el dominio externo sin www y trata el propio como directo', () => {
    expect(attributionFrom('', 'https://www.google.es/search', 'alexendros.dev')).toBe('google.es');
    expect(attributionFrom('', 'https://www.alexendros.dev/x', 'alexendros.dev')).toBe('direct');
    expect(attributionFrom('', 'no-es-url', 'alexendros.dev')).toBe('direct');
  });
});

describe('currentAttribution', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, '', '/?utm_source=Boletin&utm_medium=email');
  });
  afterEach(() => {
    consent.analytics = false;
    vi.restoreAllMocks();
  });

  it('sin consentimiento calcula en vivo y no guarda nada', () => {
    expect(currentAttribution()).toBe('boletin/email');
    expect(sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)).toBeNull();
  });

  it('con consentimiento guarda el primer toque y lo reutiliza', () => {
    consent.analytics = true;
    expect(currentAttribution()).toBe('boletin/email');
    window.history.replaceState(null, '', '/servicios/');
    expect(currentAttribution()).toBe('boletin/email');
    expect(sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY)).toBe('boletin/email');
  });

  it('si el almacenamiento falla usa el valor en vivo', () => {
    consent.analytics = true;
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(currentAttribution()).toBe('boletin/email');
  });
});
