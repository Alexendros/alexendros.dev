// Extrae y valida enlaces internos de Markdown sin dependencias externas.
// Funciones puras: el llamador decide qué ficheros leer y qué hacer con los errores.

const DEFAULT_ORIGIN = 'https://alexendros.dev';

// Elimina bloques y fragmentos de código para no validar ejemplos.
function stripCode(markdown) {
  return markdown
    .replace(/^ {0,3}(```|~~~)[^\n]*\n[\s\S]*?^ {0,3}\1[^\n]*$/gm, '')
    .replace(/`[^`\n]*`/g, '');
}

// Elimina imágenes Markdown y HTML: sus destinos no son navegación.
function stripImages(markdown) {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/!\[[^\]]*\]\[[^\]]*\]/g, '')
    .replace(/<img\b[^>]*>/gi, '');
}

function normalizePath(pathname) {
  return pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
}

// Una sola pasada cubre enlaces en línea, autolinks, definiciones de
// referencia y URLs sueltas; después se filtra por origen.
const URL_RE = /https?:\/\/[^\s<>"'`)\]]+/g;

export function extractInternalLinks(markdown, origin = DEFAULT_ORIGIN) {
  const cleaned = stripImages(stripCode(markdown));
  const base = origin.replace(/\/$/, '');
  const links = [];
  for (const match of cleaned.matchAll(URL_RE)) {
    const href = match[0].replace(/[.,;:*_]+$/, '');
    let url;
    try {
      url = new URL(href);
    } catch {
      continue;
    }
    if (url.origin !== base) continue;
    links.push({ href, path: normalizePath(url.pathname), hash: url.hash.slice(1) });
  }
  return links;
}

// Devuelve los enlaces cuyo path o ancla no existen en el mapa del build.
export function validateLinks(links, idsByPath) {
  const errors = [];
  for (const link of links) {
    if (!idsByPath.has(link.path)) {
      errors.push({ ...link, reason: 'ruta' });
    } else if (link.hash && !idsByPath.get(link.path).has(link.hash)) {
      errors.push({ ...link, reason: 'ancla' });
    }
  }
  return errors;
}
