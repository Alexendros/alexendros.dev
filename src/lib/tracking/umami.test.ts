import { describe, expect, it } from 'vitest';
import { cleanData, umamiPayload, umamiUrl } from './umami';

const env = {
  hostname: 'alexendros.dev',
  pathname: '/servicios/',
  search: '?utm_source=google&utm_medium=cpc&utm_campaign=web&email=a@b.c&gclid=x',
  referrer: 'https://www.google.com/',
  title: 'Servicios',
  language: 'es-ES',
  screen: '390x844'
};

describe('umami', () => {
  it('la URL conserva solo los UTM', () => {
    expect(umamiUrl(env.pathname, env.search)).toBe(
      '/servicios/?utm_source=google&utm_medium=cpc&utm_campaign=web'
    );
    expect(umamiUrl('/', '?email=a@b.c')).toBe('/');
  });

  it('page_view va como visita de página, sin nombre ni datos', () => {
    const body = umamiPayload('site', null, { path: '/' }, env);
    expect(body.type).toBe('event');
    expect(body.payload).not.toHaveProperty('name');
    expect(body.payload).not.toHaveProperty('data');
    expect(body.payload.url).toContain('utm_source=google');
  });

  it('los eventos llevan nombre y propiedades definidas', () => {
    const body = umamiPayload(
      'site',
      'cta_click',
      { label: 'Pedir presupuesto', location: 'hero', x: null },
      env
    );
    expect(body.payload).toMatchObject({
      website: 'site',
      name: 'cta_click',
      data: { label: 'Pedir presupuesto', location: 'hero' }
    });
    expect(cleanData({ a: undefined, b: 0, c: false })).toEqual({ b: 0, c: false });
  });
});
