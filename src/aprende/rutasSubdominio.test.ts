import { describe, expect, it } from 'vitest';
import { GET as robots } from '../pages/aprende/robots.txt';
import { GET as sitemap } from '../pages/aprende/sitemap.xml';
import { canonica, ORIGEN_APRENDE, PAGINAS } from './ruta';

const ctx = {} as never;

describe('robots.txt y sitemap.xml de aprende.alexendros.dev', () => {
  it('robots permite todo y apunta al sitemap del subdominio', async () => {
    const res = await robots(ctx);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    const texto = await res.text();
    expect(texto).toContain('User-agent: *\nAllow: /');
    expect(texto).toContain(`Sitemap: ${ORIGEN_APRENDE}/sitemap.xml`);
  });

  it('el sitemap lista cada página una vez, con URL canónica del subdominio', async () => {
    const res = await sitemap(ctx);
    expect(res.headers.get('Content-Type')).toBe('application/xml; charset=utf-8');
    const xml = await res.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(PAGINAS.map((p) => canonica(p)));
    expect(new Set(locs).size).toBe(locs.length);
    for (const loc of locs) expect(loc!.startsWith(ORIGEN_APRENDE)).toBe(true);
  });
});
