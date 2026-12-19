/**
 * Marcado de términos del glosario y de fragmentos de código en el texto de
 * /aprende. Decisión de producto: se marcan TODAS las apariciones, porque cada
 * bloque debe entenderse sin haber leído los anteriores.
 */
import { GLOSARIO } from './contenido/glosario';
import { TOKENS_CODIGO } from './contenido/codigo';
import type { EntradaGlosario } from './tipos';

/** Identificador estable de una entrada: su primera clave, sin tildes ni símbolos. */
export function slugTermino(entrada: EntradaGlosario): string {
  return entrada.claves[0]
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const POR_CLAVE = new Map<string, EntradaGlosario>();
for (const entrada of GLOSARIO) for (const clave of entrada.claves) POR_CLAVE.set(clave, entrada);

// Claves más largas primero: «modelo de lenguaje» gana a «modelo».
const CLAVES = [...POR_CLAVE.keys()].sort((a, b) => b.length - a.length);
const RX_TERMINO = new RegExp(
  `(?<![\\p{L}\\p{N}_-])(${CLAVES.map(escapar).join('|')})(?![\\p{L}\\p{N}_])`,
  'gu'
);

export type Segmento =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'termino'; texto: string; slug: string; entrada: EntradaGlosario };

/** Divide un texto en tramos de texto llano y términos del glosario. */
export function segmentar(texto: string, excluir?: string): Segmento[] {
  const out: Segmento[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(RX_TERMINO)) {
    const entrada = POR_CLAVE.get(m[0]);
    if (!entrada) continue;
    const slug = slugTermino(entrada);
    if (slug === excluir) continue;
    if (m.index > ultimo) out.push({ tipo: 'texto', texto: texto.slice(ultimo, m.index) });
    out.push({ tipo: 'termino', texto: m[0], slug, entrada });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) out.push({ tipo: 'texto', texto: texto.slice(ultimo) });
  return out;
}

/** Todos los textos de un valor (objetos y listas anidados). */
export function textosDe(valor: unknown): string[] {
  if (typeof valor === 'string') return [valor];
  if (Array.isArray(valor)) return valor.flatMap(textosDe);
  if (valor && typeof valor === 'object') return Object.values(valor).flatMap(textosDe);
  return [];
}

/** Entradas del glosario que aparecen en alguno de los textos, en orden alfabético. */
export function terminosUsados(textos: readonly string[]): EntradaGlosario[] {
  const usados = new Set<EntradaGlosario>();
  for (const t of textos)
    for (const s of segmentar(t)) if (s.tipo === 'termino') usados.add(s.entrada);
  return GLOSARIO.filter((e) => usados.has(e));
}

/* ---------- Fragmentos de código ---------- */

const RX_TOKEN = new RegExp(
  TOKENS_CODIGO.map(([f]) => f)
    .sort((a, b) => b.length - a.length)
    .map(escapar)
    .join('|'),
  'g'
);
const INDICE_TOKEN = new Map(TOKENS_CODIGO.map(([f], i) => [f, i]));

export type SegmentoCodigo = { texto: string; token?: number };

/** Divide código en tramos llanos y fragmentos con explicación. */
export function segmentarCodigo(codigo: string): SegmentoCodigo[] {
  const out: SegmentoCodigo[] = [];
  let ultimo = 0;
  for (const m of codigo.matchAll(RX_TOKEN)) {
    if (m.index > ultimo) out.push({ texto: codigo.slice(ultimo, m.index) });
    out.push({ texto: m[0], token: INDICE_TOKEN.get(m[0]) });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < codigo.length) out.push({ texto: codigo.slice(ultimo) });
  return out;
}

/** Índices de los fragmentos explicados que aparecen en los códigos. */
export function tokensUsados(codigos: readonly string[]): number[] {
  const usados = new Set<number>();
  for (const c of codigos)
    for (const s of segmentarCodigo(c)) if (s.token !== undefined) usados.add(s.token);
  return [...usados].sort((a, b) => a - b);
}

/* ---------- Fuentes ---------- */

const NOMBRES_FUENTE: Record<string, string> = {
  'docs.claude.com': 'Documentación de Claude',
  'www.freedesktop.org': 'Manual de systemd',
  'modelcontextprotocol.io': 'Sitio oficial de MCP',
  'docs.github.com': 'Documentación de GitHub',
  'pnpm.io': 'Documentación de pnpm',
  'git-scm.com': 'Documentación de Git',
  'aur.archlinux.org': 'Arch User Repository',
  'www.w3.org': 'W3C',
  'pypi.org': 'PyPI',
  'hyprland.org': 'Sitio oficial de Hyprland',
  'uapi-group.org': 'UAPI Group'
};

/** Nombre legible de la fuente de una entrada. */
export function nombreFuente(url: string): string {
  const host = new URL(url).hostname;
  if (host === 'es.wikipedia.org') return 'Wikipedia (español)';
  if (host === 'en.wikipedia.org') return 'Wikipedia (inglés)';
  return NOMBRES_FUENTE[host] ?? host;
}
