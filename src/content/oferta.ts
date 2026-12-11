import { z } from 'zod';

const nonEmptyTrimmed = z.string().trim().min(1);

export const ofertaIdSchema = z.enum(['revisar', 'crear', 'colaborar']);

export const ofertaItemSchema = z.object({
  id: ofertaIdSchema,
  nombre: nonEmptyTrimmed
});

export type OfertaId = z.infer<typeof ofertaIdSchema>;
export type OfertaItem = z.infer<typeof ofertaItemSchema>;

/**
 * Fuente única de los nombres de la oferta canónica (decisión 0042).
 * Tres vías, en este orden: revisar, crear y colaborar.
 * El sitio web profesional es un módulo del portal, no una ficha.
 */
export const OFERTA = [
  { id: 'revisar', nombre: 'Revisar lo que ya existe' },
  { id: 'crear', nombre: 'Crear una web o una tienda' },
  { id: 'colaborar', nombre: 'Sumar un programador al equipo' }
] as const satisfies readonly OfertaItem[];

const ids = new Set<OfertaId>();
const ordenCanonico = ofertaIdSchema.options;

OFERTA.forEach((item, i) => {
  const parsed = ofertaItemSchema.safeParse(item);
  if (!parsed.success) {
    throw new Error(`OfertaItem ${i} inválido: ${parsed.error.message}`);
  }
  if (ids.has(item.id)) throw new Error(`Oferta id duplicado: ${item.id}`);
  if (item.id !== ordenCanonico[i]) {
    throw new Error(`Oferta en orden no canónico: ${item.id} en posición ${i}`);
  }
  ids.add(item.id);
});

if (OFERTA.length !== ordenCanonico.length) {
  throw new Error('La oferta canónica necesita exactamente tres vías');
}

export function ofertaNombre(id: OfertaId): string {
  const item = OFERTA.find((entry) => entry.id === id);
  if (!item) throw new Error(`Oferta desconocida: ${id}`);
  return item.nombre;
}
