import inventory from '../../docs/cookies-inventory.json';
import { articles } from '../content/articles';
import { legalNoticePublishedAt, privacyPublishedAt } from '../content/legal';
import { site } from '../content/site';

/** Fecha visible en /accesibilidad/; no se actualiza aquí (evaluación parcial). */
const ACCESIBILIDAD_PUBLICADA = '2026-11-26';

function isoDate(value: string, field: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`sitemapLastmod: ${field} no es YYYY-MM-DD: ${value}`);
  }
  return value;
}

function latestArticleDate(): string {
  const dates = articles.map((article) => isoDate(article.published, article.slug)).sort();
  const latest = dates.at(-1);
  if (!latest) throw new Error('sitemapLastmod: no hay artículos con fecha');
  return latest;
}

/** lastmod por ruta canónica, solo cuando el contenido declara fecha. */
export function sitemapLastmodByPath(): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  map.set('/identidad/', isoDate(legalNoticePublishedAt, 'legalNoticePublishedAt'));
  map.set('/privacidad/', isoDate(privacyPublishedAt, 'privacyPublishedAt'));
  map.set('/cookies/', isoDate(inventory.updatedAt, 'cookies.updatedAt'));
  map.set('/accesibilidad/', isoDate(ACCESIBILIDAD_PUBLICADA, 'accesibilidad'));
  const articulos = latestArticleDate();
  map.set('/articulos/', articulos);
  for (const article of articles) {
    map.set(`/articulos/${article.slug}/`, isoDate(article.published, article.slug));
  }
  return map;
}

/** Devuelve lastmod W3C (YYYY-MM-DD) si la URL del sitemap tiene fecha de contenido. */
export function lastmodForSitemapUrl(url: string): string | undefined {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return undefined;
  }
  if (new URL(url).origin !== new URL(site.url).origin) return undefined;
  return sitemapLastmodByPath().get(pathname);
}
