import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { TEMAS } from './contenido';
import { GLOSARIO } from './contenido/glosario';
import { PREGUNTAS, RETOS } from './contenido/repaso';
import { TOKENS_CODIGO } from './contenido/codigo';
import { PREGUNTAS_SELECTOR, decidir } from './contenido/selector';
import {
  EntradaGlosarioSchema,
  EntradaTemaSchema,
  PreguntaSchema,
  PreguntaSelectorSchema
} from './tipos';

const palabras = (s: string) => s.trim().split(/\s+/).length;
const textoDe = (v: unknown): string[] =>
  typeof v === 'string'
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(textoDe)
      : v && typeof v === 'object'
        ? Object.values(v).flatMap(textoDe)
        : [];

describe('aprende · estructura', () => {
  it('tiene 8 temas válidos, numerados en orden y con slug único', () => {
    expect(TEMAS).toHaveLength(8);
    z.array(EntradaTemaSchema).parse(TEMAS);
    expect(TEMAS.map((t) => t.num)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(TEMAS.map((t) => t.slug)).size).toBe(8);
  });

  it('cada tema tiene ids de sección únicos y cierra con IA o con el cierre de la ruta', () => {
    for (const { tema, num } of TEMAS) {
      const ids = tema.secs.map((s) => s.id);
      expect(new Set(ids).size, `tema ${num}`).toBe(ids.length);
      expect(tema.secs.at(-1)?.t, `tema ${num}`).toMatch(/Inteligencia artificial|Cierre/);
    }
  });

  it('solo el tema 1 contiene el selector', () => {
    const con = TEMAS.filter((t) => t.tema.secs.some((s) => s.b.some((b) => b.k === 'selector')));
    expect(con.map((t) => t.num)).toEqual([1]);
  });
});

describe('aprende · glosario', () => {
  it('127 entradas válidas con fuente https', () => {
    expect(GLOSARIO).toHaveLength(127);
    z.array(EntradaGlosarioSchema).parse(GLOSARIO);
  });

  it('claves únicas en todo el glosario', () => {
    const claves = GLOSARIO.flatMap((e) => e.claves);
    expect(claves.filter((c, i) => claves.indexOf(c) !== i)).toEqual([]);
  });

  it('definiciones de 40 palabras como máximo', () => {
    expect(GLOSARIO.filter((e) => palabras(e.def) > 40).map((e) => e.claves[0])).toEqual([]);
  });
});

describe('aprende · repaso', () => {
  it('3 preguntas por tema (4 en el tema 8) y un reto por tema', () => {
    for (let n = 1; n <= 8; n++) {
      z.array(PreguntaSchema).parse(PREGUNTAS[n]);
      expect(PREGUNTAS[n]).toHaveLength(n === 8 ? 4 : 3);
      expect(RETOS[n]).toBeTruthy();
    }
  });

  it('33 explicaciones de código sin fragmentos repetidos', () => {
    expect(TOKENS_CODIGO).toHaveLength(33);
    expect(new Set(TOKENS_CODIGO.map(([f]) => f)).size).toBe(33);
  });
});

describe('aprende · selector', () => {
  it('4 preguntas válidas', () => {
    z.array(PreguntaSelectorSchema).length(4).parse(PREGUNTAS_SELECTOR);
  });

  it('recomienda según las respuestas', () => {
    expect(
      decidir({ datos: 'estructurados', porta: 'host', mant: 'equipo', disparo: 'periodico' })
    ).toEqual({
      lenguaje: 'Python o TypeScript (el del repo)',
      solucion: 'Script + temporizador de systemd (tema 7)',
      motivo: 'Tipos, tests y mantenimiento compartido superan lo que ofrece un script sencillo.'
    });
    expect(decidir({ datos: 'texto', porta: 'host', mant: 'yo', disparo: 'manual' }).lenguaje).toBe(
      'Bash'
    );
    expect(decidir({ mant: 'binario' }).lenguaje).toBe('Go o Rust');
  });
});

describe('aprende · términos vetados', () => {
  it('sin restos de versiones anteriores', () => {
    const todo = [TEMAS, GLOSARIO, PREGUNTAS, RETOS].flatMap(textoDe).join('\n');
    for (const vetado of [
      /\bUbuntu\b/,
      /\bruntime\b/i,
      /Anatomía/,
      /IA en este tema/,
      /\bTODO\b/,
      /lorem/i
    ]) {
      expect(todo).not.toMatch(vetado);
    }
  });
});
