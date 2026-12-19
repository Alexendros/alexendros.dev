/**
 * Modelo de datos de aprende.alexendros.dev («Fundamentos de informática digital»).
 * Los esquemas Zod validan el contenido en los tests; los tipos se infieren de ellos.
 */
import { z } from 'zod';

const texto = z.string().min(1);
const fila = z.array(z.string());

export const BloqueSchema = z.discriminatedUnion('k', [
  z.object({
    k: z.literal('cards'),
    num: z.boolean().optional(),
    items: z.array(z.tuple([texto, texto])).min(1)
  }),
  z.object({
    k: z.literal('tabla'),
    h: z.array(texto).min(2),
    rows: z.array(fila).min(1),
    filtro: z.boolean().optional()
  }),
  z.object({
    k: z.literal('anat'),
    nota: texto,
    lines: z.array(z.tuple([z.string(), z.string()])).min(1)
  }),
  z.object({ k: z.literal('code'), nota: texto, t: texto }),
  z.object({
    k: z.literal('ej'),
    items: z.array(z.object({ t: texto, d: texto, c: texto })).min(1)
  }),
  z.object({ k: z.literal('h3'), t: texto }),
  z.object({ k: z.literal('sub'), t: texto, s: texto }),
  z.object({ k: z.literal('rule'), t: texto }),
  z.object({ k: z.literal('selector') })
]);

export const SeccionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nav: texto,
  t: texto,
  s: texto,
  b: z.array(BloqueSchema).min(1),
  regla: texto.optional()
});

export const TemaSchema = z.object({
  eyebrow: texto,
  h1: texto,
  lead: texto,
  obj: z.array(texto).min(3),
  res: z.array(texto).min(3),
  secs: z.array(SeccionSchema).min(8)
});

export const CapaSchema = z.enum(['piezas', 'cimientos', 'puesta-en-marcha', 'inteligencia']);

export const EntradaTemaSchema = z.object({
  num: z.number().int().min(1).max(8),
  slug: z.string().regex(/^[1-8]-[a-z]+$/),
  nav: texto,
  titulo: texto,
  pregunta: texto.endsWith('?'),
  capa: CapaSchema,
  tema: TemaSchema
});

export const EntradaGlosarioSchema = z.object({
  claves: z.array(texto).min(1),
  def: texto,
  fuente: z.url({ protocol: /^https$/ }),
  ejemplo: texto.optional()
});

export const PreguntaSchema = z
  .object({
    pregunta: texto,
    opciones: z.array(texto).min(2),
    correcta: z.number().int().min(0),
    explicacion: texto
  })
  .refine((p) => p.correcta < p.opciones.length, 'correcta fuera de rango');

export const PreguntaSelectorSchema = z.object({
  id: z.enum(['datos', 'porta', 'mant', 'disparo']),
  pregunta: texto,
  ayuda: texto,
  opciones: z.array(z.object({ id: texto, texto, detalle: texto })).min(2)
});

export type Bloque = z.infer<typeof BloqueSchema>;
export type Seccion = z.infer<typeof SeccionSchema>;
export type Tema = z.infer<typeof TemaSchema>;
export type Capa = z.infer<typeof CapaSchema>;
export type EntradaTema = z.infer<typeof EntradaTemaSchema>;
export type EntradaGlosario = z.infer<typeof EntradaGlosarioSchema>;
export type Pregunta = z.infer<typeof PreguntaSchema>;
export type PreguntaSelector = z.infer<typeof PreguntaSelectorSchema>;
