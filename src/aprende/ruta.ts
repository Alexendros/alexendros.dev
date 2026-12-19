/**
 * Rutas de /aprende. Los enlaces internos son RELATIVOS para que la misma página
 * funcione en aprende.alexendros.dev/…, en alexendros.dev/aprende/… (vistas previas
 * y local) sin reescribir nada. El canónico siempre es el subdominio.
 */
import { TEMAS } from './contenido';

export const ORIGEN_APRENDE = 'https://aprende.alexendros.dev';
export const BASE_LOCAL = '/aprende/';

/** Página de /aprende expresada sin prefijo: '' (ruta), '3-servicio/', 'glosario/'. */
export type Pagina = string;

export const PAGINAS: readonly Pagina[] = ['', ...TEMAS.map((t) => `${t.slug}/`), 'glosario/'];

/** Enlace relativo entre dos páginas de /aprende (ambas de un solo nivel). */
export function rel(desde: Pagina, hasta: Pagina): string {
  const subir = desde === '' ? './' : '../';
  return `${subir}${hasta}`;
}

/** URL canónica absoluta en el subdominio. */
export function canonica(pagina: Pagina): string {
  return `${ORIGEN_APRENDE}/${pagina}`;
}

/** Ruta interna del build: /aprende/<pagina>. */
export function rutaLocal(pagina: Pagina): string {
  return `${BASE_LOCAL}${pagina}`;
}

export const ETIQUETA_CAPA: Record<string, string> = {
  piezas: 'Piezas',
  cimientos: 'Cimientos',
  'puesta-en-marcha': 'Puesta en marcha',
  inteligencia: 'Inteligencia'
};
