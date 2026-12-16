import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SEO_DESCRIPTION_MAX,
  SEO_DESCRIPTION_MIN,
  SEO_TITLE_MAX,
  SEO_TITLE_MIN
} from '../content/seo';
import { TEMAS } from './contenido';
import { GLOSARIO } from './contenido/glosario';
import { segmentar, segmentarCodigo, slugTermino } from './marcado';
import { canonica, PAGINAS, rel } from './ruta';
import { SEO_APRENDE } from './seo';
import { minutosLectura, minutosPractica } from './tiempos';

const RESERVADOS = ['resumen', 'repaso', 'reto', 'objetivos-titulo', 'temas-titulo'];

function ficheros(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? ficheros(p) : [p];
  });
}

describe('aprende · páginas', () => {
  it('cada página tiene snippet SEO en banda', () => {
    expect(Object.keys(SEO_APRENDE).sort()).toEqual([...PAGINAS].sort());
    for (const [p, s] of Object.entries(SEO_APRENDE)) {
      expect(s.title.length, `title ${p}`).toBeGreaterThanOrEqual(SEO_TITLE_MIN);
      expect(s.title.length, `title ${p}`).toBeLessThanOrEqual(SEO_TITLE_MAX);
      expect(s.description.length, `description ${p}`).toBeGreaterThanOrEqual(SEO_DESCRIPTION_MIN);
      expect(s.description.length, `description ${p}`).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX);
    }
  });

  it('los ids de sección no chocan con los de la plantilla', () => {
    for (const { tema, num } of TEMAS) {
      for (const s of tema.secs) expect(RESERVADOS, `tema ${num}`).not.toContain(s.id);
    }
  });

  it('enlaces relativos y canónico en el subdominio', () => {
    expect(rel('', 'glosario/')).toBe('./glosario/');
    expect(rel('3-servicio/', '4-aplicacion/')).toBe('../4-aplicacion/');
    expect(rel('glosario/', '')).toBe('../');
    expect(canonica('3-servicio/')).toBe('https://aprende.alexendros.dev/3-servicio/');
  });

  it('ninguna página de /aprende enlaza con ruta absoluta a /aprende', () => {
    const fuentes = [...ficheros('src/aprende'), ...ficheros('src/pages/aprende')].filter((f) =>
      /\.(astro|ts)$/.test(f)
    );
    for (const f of fuentes) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/href=["'`{]*\/aprende/);
    }
  });

  it('tiempos razonables por tema', () => {
    for (const { tema, num } of TEMAS) {
      expect(minutosLectura(tema), `tema ${num}`).toBeGreaterThan(0);
      expect(minutosPractica(tema) % 5, `tema ${num}`).toBe(0);
    }
  });
});

describe('aprende · marcado', () => {
  it('slugs de términos únicos', () => {
    const slugs = GLOSARIO.map(slugTermino);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
  });

  it('marca términos completos y prefiere la clave más larga', () => {
    const s = segmentar('Un modelo de lenguaje escucha en localhost.');
    const marcados = s.filter((x) => x.tipo === 'termino').map((x) => x.texto);
    expect(marcados).toContain('modelo de lenguaje');
    expect(marcados).toContain('localhost');
    expect(segmentar('APIsimple').some((x) => x.tipo === 'termino')).toBe(false);
  });

  it('respeta la exclusión de la propia entrada', () => {
    const e = GLOSARIO.find((g) => g.claves.includes('systemd'))!;
    expect(segmentar('systemd', slugTermino(e)).every((x) => x.tipo === 'texto')).toBe(true);
  });

  it('el código se reconstruye igual tras marcarlo', () => {
    const c = 'set -Eeuo pipefail\ntrap cleanup EXIT';
    expect(
      segmentarCodigo(c)
        .map((x) => x.texto)
        .join('')
    ).toBe(c);
    expect(segmentarCodigo(c).some((x) => x.token !== undefined)).toBe(true);
  });
});

describe('aprende · fuentes', () => {
  it('nombra las fuentes por host exacto', async () => {
    const { nombreFuente } = await import('./marcado');
    expect(nombreFuente('https://es.wikipedia.org/wiki/X')).toBe('Wikipedia (español)');
    expect(nombreFuente('https://en.wikipedia.org/wiki/X')).toBe('Wikipedia (inglés)');
    expect(nombreFuente('https://evilwikipedia.org/wiki/X')).toBe('evilwikipedia.org');
  });
});
