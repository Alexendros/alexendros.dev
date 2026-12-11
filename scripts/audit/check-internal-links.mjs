import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { extractInternalLinks, validateLinks } from './markdown-links.mjs';
const DIST = process.argv[2] ?? 'dist',
  ORIGIN = 'https://alexendros.dev';
const norm = (s) => (s.length > 1 ? s.replace(/\/$/, '') : s);
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });
const route = (p) =>
  norm(
    '/' +
      p
        .slice(DIST.length + 1)
        .replace(/index\.html$/, '')
        .replace(/\.html$/, '')
  );
const ids = new Map(),
  links = [];
for (const p of walk(DIST)) {
  const h = readFileSync(p, 'utf8');
  ids.set(route(p), new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  for (const m of h.matchAll(/<a\s[^>]*href="([^"]+)"/g)) links.push([route(p), m[1]]);
}
let errors = 0,
  warns = 0;
for (const [from, href] of links) {
  if (/^(mailto:|tel:|javascript:)/.test(href)) continue;
  if (/^https?:/.test(href)) {
    try {
      if (new URL(href).origin !== ORIGIN) continue;
    } catch {
      continue;
    }
  }
  const u = new URL(href, ORIGIN + (from === '/' ? '/' : from + '/'));
  const path = norm(u.pathname);
  if (path.includes('.')) {
    const filePath = join(DIST, path.replace(/^\//, ''));
    if (!existsSync(filePath)) {
      console.error(`ERROR archivo inexistente  ${from} -> ${href}`);
      errors++;
    }
    continue;
  }
  if (!ids.has(path)) {
    console.error(`ERROR ruta inexistente  ${from} -> ${href}`);
    errors++;
    continue;
  }
  if (u.hash && !ids.get(path).has(u.hash.slice(1))) {
    console.error(`ERROR ancla inexistente ${from} -> ${href}`);
    errors++;
  }
  if (u.pathname.length > 1 && !u.pathname.endsWith('/') && !u.pathname.includes('.')) {
    console.warn(`WARN sin barra final   ${from} -> ${href}`);
    warns++;
  }
}
// Enlaces internos de la documentación Markdown (README y contribución).
// MARKDOWN_FILES permite acotar o sustituir la lista, separada por comas.
const MARKDOWN_FILES = (process.env.MARKDOWN_FILES ?? 'README.md,AGENTS.md,CONTRIBUTING.md')
  .split(',')
  .map((file) => file.trim())
  .filter(Boolean);
let markdownLinks = 0;
for (const file of MARKDOWN_FILES) {
  const filePath = isAbsolute(file) ? file : join(process.cwd(), file);
  if (!existsSync(filePath)) continue;
  const fileLinks = extractInternalLinks(readFileSync(filePath, 'utf8'), ORIGIN);
  markdownLinks += fileLinks.length;
  for (const failure of validateLinks(fileLinks, ids)) {
    console.error(`ERROR ${failure.reason} inexistente en ${file}  -> ${failure.href}`);
    errors++;
  }
}
console.log({ pages: ids.size, links: links.length, errors, warns, markdownLinks });
process.exitCode = errors ? 1 : 0;
