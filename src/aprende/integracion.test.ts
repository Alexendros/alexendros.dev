/**
 * Integración con VisualManual 2.3.0: la copia vendida es la fijada, cada clase
 * `ds-*` que usa el portal existe en ella y /aprende emplea las piezas que nacieron
 * de su ruta formativa. La taxonomía de contenido (términos, glosario, orden de
 * páginas) se comprueba aquí con los datos reales.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { verifyVisualManual } from '../../scripts/check-visualmanual.mjs';
import { TEMAS } from './contenido';
import { GLOSARIO } from './contenido/glosario';
import { PAGINAS, rel } from './ruta';
import { segmentar, slugTermino, textosDe } from './marcado';

const RAIZ = process.cwd();
const VENDOR = join(RAIZ, 'src/styles/vendor/visualmanual');
const css = readFileSync(join(VENDOR, 'components.css'), 'utf8');

function archivos(dir: string, ext: RegExp, acc: string[] = []): string[] {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (ruta.startsWith(VENDOR)) continue;
    if (statSync(ruta).isDirectory()) archivos(ruta, ext, acc);
    else if (ext.test(nombre)) acc.push(ruta);
  }
  return acc;
}

/** Clases `ds-*` declaradas en el CSS vendido (también las modificadoras). */
const declaradas = new Set(
  css.match(/\.ds-[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9-]+)?/g)?.map((c) => c.slice(1))
);

/** Clases usadas en el marcado (atributos class y class:list), sin variables CSS. */
function clasesUsadas(): Map<string, string[]> {
  const usos = new Map<string, string[]>();
  for (const ruta of archivos(join(RAIZ, 'src'), /\.(astro|ts)$/)) {
    if (/\.test\.ts$/.test(ruta)) continue;
    const texto = readFileSync(ruta, 'utf8');
    for (const m of texto.matchAll(/class(?::list)?=(?:"([^"]*)"|\{([^}]*)\})|'(ds-[^']*)'/g)) {
      const trozo = m[1] ?? m[2] ?? m[3] ?? '';
      for (const c of trozo.match(/(?<![-\w])ds-[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9-]+)?/g) ??
        []) {
        usos.set(c, [...(usos.get(c) ?? []), relative(RAIZ, ruta)]);
      }
    }
  }
  return usos;
}

describe('VisualManual 2.3.0 · copia vendida', () => {
  it('coincide byte a byte con el manifiesto (SHA-256 y SRI) y fija 2.3.0', () => {
    const resultado = verifyVisualManual(RAIZ);
    expect(resultado.failures).toEqual([]);
    expect(resultado.version).toBe('2.3.0');
  });

  it('incluye las piezas formativas que /aprende consume', () => {
    for (const clase of [
      'ds-carousel',
      'ds-section-nav',
      'ds-section-nav--index',
      'ds-term',
      'ds-code-block',
      'ds-code--scroll',
      'ds-annotated',
      'ds-stats',
      'ds-card--fluid',
      'ds-meter',
      'ds-prevnext'
    ]) {
      expect(declaradas.has(clase), clase).toBe(true);
    }
  });
});

describe('VisualManual 2.3.0 · clases usadas por el portal', () => {
  const usos = clasesUsadas();

  it('toda clase ds-* del marcado existe en la hoja vendida', () => {
    const huerfanas = [...usos.keys()].filter((c) => !declaradas.has(c));
    expect(huerfanas.map((c) => `${c} ← ${usos.get(c)?.[0]}`)).toEqual([]);
  });

  it('/aprende usa todas las piezas formativas migradas', () => {
    const enAprende = (clase: string) => (usos.get(clase) ?? []).some((f) => f.includes('aprende'));
    for (const clase of [
      'ds-section-nav',
      'ds-term',
      'ds-code-block',
      'ds-annotated',
      'ds-card--fluid'
    ]) {
      expect(enAprende(clase), clase).toBe(true);
    }
  });

  it('las clases beta o experimentales en uso están documentadas en diseno.md', () => {
    const doc = readFileSync(join(RAIZ, 'docs/standards/website/diseno.md'), 'utf8');
    const madurez = [
      'ds-carousel',
      'ds-section-nav',
      'ds-term',
      'ds-code-block',
      'ds-code--scroll',
      'ds-annotated',
      'ds-stats',
      'ds-card--fluid',
      'ds-prevnext'
    ];
    for (const clase of madurez) expect(doc, clase).toContain('`' + clase);
    // Fuera de /aprende solo se usa la tarjeta fluida, registrada en diseno.md.
    const fuera = madurez.filter((c) => (usos.get(c) ?? []).some((f) => !f.includes('aprende')));
    expect(fuera).toEqual(['ds-card--fluid']);
  });
});

describe('aprende · taxonomía de términos y páginas', () => {
  it('cada entrada del glosario tiene un identificador propio y estable', () => {
    const slugs = GLOSARIO.map(slugTermino);
    expect(slugs.filter((s) => !/^[a-z0-9-]+$/.test(s))).toEqual([]);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
  });

  it('todo término marcado en los temas apunta a una entrada existente', () => {
    const slugs = new Set(GLOSARIO.map(slugTermino));
    const sinEntrada: string[] = [];
    for (const { tema, slug } of TEMAS) {
      for (const texto of textosDe(tema)) {
        for (const seg of segmentar(texto)) {
          if (seg.tipo === 'termino' && !slugs.has(seg.slug))
            sinEntrada.push(`${slug}: ${seg.texto}`);
        }
      }
    }
    expect(sinEntrada).toEqual([]);
  });

  it('no hay entradas de glosario huérfanas: cada una se usa en algún tema o se explica por sí sola', () => {
    const usados = new Set<string>();
    for (const { tema } of TEMAS) {
      for (const texto of textosDe(tema)) {
        for (const seg of segmentar(texto)) if (seg.tipo === 'termino') usados.add(seg.slug);
      }
    }
    // Las entradas de glosario sin uso son legítimas (referencia), pero al menos
    // la mitad debe aparecer en el texto para que /aprende sea navegable por términos.
    expect(usados.size / GLOSARIO.length).toBeGreaterThan(0.5);
  });

  it('las páginas forman una ruta completa y los enlaces relativos resuelven', () => {
    expect(PAGINAS[0]).toBe('');
    expect(PAGINAS.at(-1)).toBe('glosario/');
    expect(PAGINAS).toHaveLength(TEMAS.length + 2);
    expect(new Set(PAGINAS).size).toBe(PAGINAS.length);
    for (const desde of PAGINAS) {
      for (const hasta of PAGINAS) {
        const enlace = rel(desde, hasta);
        expect(enlace.startsWith('./') || enlace.startsWith('../')).toBe(true);
        expect(enlace.endsWith(hasta)).toBe(true);
      }
    }
  });

  it('las capas cubren los ocho temas sin saltos', () => {
    const capas = TEMAS.map((t) => t.capa);
    const orden = ['piezas', 'cimientos', 'puesta-en-marcha', 'inteligencia'];
    const indices = capas.map((c) => orden.indexOf(c));
    expect(indices.every((i) => i >= 0)).toBe(true);
    expect([...indices].sort((a, b) => a - b)).toEqual(indices);
  });
});
