import { describe, expect, it } from 'vitest';
import { lastmodForSitemapUrl, sitemapLastmodByPath } from './sitemapLastmod';

describe('sitemapLastmod', () => {
  it('asigna lastmod solo a rutas con fecha de contenido', () => {
    const map = sitemapLastmodByPath();
    expect(map.get('/articulos/presupuesto-web/')).toBe('2026-10-18');
    expect(map.get('/articulos/web-o-app-a-medida/')).toBe('2026-10-18');
    expect(map.get('/articulos/')).toBe('2026-10-18');
    expect(map.get('/identidad/')).toBe('2026-12-20');
    expect(map.get('/privacidad/')).toBe('2026-12-20');
    expect(map.get('/cookies/')).toBe('2026-12-21');
    expect(map.get('/accesibilidad/')).toBe('2026-11-26');
    expect(map.has('/')).toBe(false);
    expect(map.has('/servicios/')).toBe(false);
  });

  it('resuelve la URL absoluta del apex y ignora otros orígenes', () => {
    expect(lastmodForSitemapUrl('https://alexendros.dev/articulos/presupuesto-web/')).toBe(
      '2026-10-18'
    );
    expect(lastmodForSitemapUrl('https://alexendros.dev/')).toBeUndefined();
    expect(lastmodForSitemapUrl('https://aprende.alexendros.dev/')).toBeUndefined();
  });
});
