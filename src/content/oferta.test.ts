import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalogoPromocional } from './catalogo';
import { homeVias } from './home';
import { OFERTA, ofertaNombre } from './oferta';

const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');

const RUTAS_CONOCIDAS = new Set([
  '/',
  '/servicios/',
  '/servicios/software-a-medida/',
  '/metodologia/',
  '/referencias/',
  '/contacto/'
]);

function enlacesInternos(source: string): string[] {
  const enlaces: string[] = [];
  for (const match of source.matchAll(/https:\/\/alexendros\.dev(\/[^\s)]*)?/g)) {
    enlaces.push(match[1] ?? '/');
  }
  return enlaces;
}

const nombresCanonicos = OFERTA.map((item) => item.nombre);

describe('oferta canónica', () => {
  it('tres vías con ids y nombres únicos, sin espacios sobrantes y en orden canónico', () => {
    expect(OFERTA.map((item) => item.id)).toEqual(['revisar', 'crear', 'colaborar']);
    expect(new Set(nombresCanonicos).size).toBe(nombresCanonicos.length);
    for (const nombre of nombresCanonicos) {
      expect(nombre).toBe(nombre.trim());
      expect(nombre.length).toBeGreaterThan(0);
    }
    expect(ofertaNombre('revisar')).toBe('Revisar lo que ya existe');
  });

  it('la portada proyecta los nombres canónicos en el mismo orden', () => {
    expect(homeVias.map((via) => via.title)).toEqual(nombresCanonicos);
    expect(homeVias.map((via) => via.id)).toEqual(OFERTA.map((item) => item.id));
  });

  it('el catálogo promocional proyecta los nombres canónicos en el mismo orden', () => {
    expect(catalogoPromocional.map((item) => item.titulo)).toEqual(nombresCanonicos);
  });

  it('el README usa los nombres, no ancla a #portal-heading y solo enlaza rutas conocidas', () => {
    for (const nombre of nombresCanonicos) {
      expect(readme).toContain(nombre);
    }
    expect(readme).not.toContain('#portal-heading');

    const enlaces = enlacesInternos(readme);
    expect(enlaces.length).toBeGreaterThan(0);
    for (const enlace of enlaces) {
      const ruta = enlace.split('#')[0].replace(/[.,;:]+$/, '');
      expect(RUTAS_CONOCIDAS.has(ruta), `${enlace} no está en la lista de rutas conocidas`).toBe(
        true
      );
    }
  });
});
