#!/usr/bin/env node
/**
 * Completa `.amplify/deployment-manifest.json` (salida de @aws-amplifygen3/adapter-astro)
 * con lo que en Vercel hacen vercel.json y scripts/aprende-host-routes.mjs:
 *
 *  1. Cabeceras de seguridad y CSP en todas las respuestas, desde el grupo `/(.*)`
 *     de vercel.json (la CSP la sincroniza antes inject-csp-hashes desde src/lib/csp.ts).
 *     Se aplican en el CDN con una ruta `headers` (no terminal): sin middleware ni cómputo.
 *  2. Subdominios por cabecera Host: designsystem.alexendros.dev y aprende.alexendros.dev.
 *  3. Redirecciones sin condición de vercel.json (301/308, con `:param*` → `$1`).
 *  4. Sin superficie /_image (decisión 0039) ni sharp/libvips en el cómputo.
 *  5. Cache-Control del HTML igual que en Vercel (el adaptador pone max-age=3600).
 *
 * `www` → apex no va aquí: es una redirección de dominio en la consola de Amplify.
 *
 * Uso (tras `astro build` con DEPLOY_TARGET=amplify): node scripts/amplify-manifest.mjs
 */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HOST_APEX, HOST_APRENDE, paginasConstruidas } from './aprende-host-routes.mjs';

export const HOST_DESIGNSYSTEM = 'designsystem.alexendros.dev';

/** Cache-Control del HTML en Vercel (vercel.json, grupo `/(.*)`). */
export const HTML_CACHE_CONTROL = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';
const ADAPTER_HTML_CACHE = 'public, max-age=3600';

/** Recursos del apex que el subdominio aprende sirve tal cual (como en Vercel). */
const COMPARTIDOS = ['_astro/', 'api/', 'og/', 'favicon.svg', 'apple-touch-icon.png'];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hostIs = (host) => ({ operationType: 'Header', key: 'host', value: host, operation: 'Eq' });

/**
 * Cabeceras globales de vercel.json (grupo `/(.*)`), sin Cache-Control: una cabecera
 * de ruta pisa la del origen, y el HTML, /_astro y la API necesitan valores distintos.
 */
export function globalHeaders(vercel) {
  const group = (vercel.headers ?? []).find((g) => g.source === '/(.*)');
  if (!group) throw new Error('[amplify-manifest] vercel.json sin grupo de cabeceras /(.*)');
  const out = {};
  for (const { key, value } of group.headers ?? []) {
    if (String(key).toLowerCase() === 'cache-control') continue;
    out[key] = value;
  }
  if (!Object.keys(out).some((k) => k.toLowerCase() === 'content-security-policy')) {
    throw new Error('[amplify-manifest] falta Content-Security-Policy en vercel.json');
  }
  return out;
}

/** `/a/:x*` → regex con grupo de captura; acepta la barra final opcional. */
export function sourceRegex(source) {
  let body = '';
  let rest = source;
  while (rest.length) {
    const m = rest.match(/^:([A-Za-z_]\w*)(\*)?/);
    if (m) {
      body += m[2] ? '(.*)' : '([^/]+)';
      rest = rest.slice(m[0].length);
      continue;
    }
    body += esc(rest[0]);
    rest = rest.slice(1);
  }
  if (body.endsWith('(.*)')) return `^${body}$`;
  return `^${body.replace(/\/$/, '')}/?$`;
}

/** Destino con `:param` → `$N` según el orden en el origen. */
export function targetUri(source, destination) {
  const params = [...source.matchAll(/:([A-Za-z_]\w*)\*?/g)].map((m) => m[1]);
  return destination.replace(/:([A-Za-z_]\w*)\*?/g, (whole, name) => {
    const i = params.indexOf(name);
    return i === -1 ? whole : `$${i + 1}`;
  });
}

/** Mismo código que Vercel: permanent → 308, permanent:false → 307, statusCode tal cual. */
export function statusOf(rule) {
  if (typeof rule.statusCode === 'number') return rule.statusCode;
  return rule.permanent === false ? 307 : 308;
}

/** Redirecciones sin `has` de vercel.json; `/x` y `/x/` quedan en una sola ruta. */
export function redirectRoutes(vercel) {
  const seen = new Set();
  const routes = [];
  for (const rule of vercel.redirects ?? []) {
    if (rule.has?.length) continue;
    const source = sourceRegex(rule.source);
    if (seen.has(source)) continue;
    seen.add(source);
    routes.push({
      source,
      target: {
        kind: 'redirect',
        statusCode: statusOf(rule),
        targetUri: targetUri(rule.source, rule.destination)
      }
    });
  }
  return routes;
}

/** designsystem.alexendros.dev: `/` sirve la vitrina y `/design-system/` vuelve a `/`. */
export function designSystemRoutes() {
  const condition = hostIs(HOST_DESIGNSYSTEM);
  return [
    {
      source: '^/(?:index\\.html)?$',
      condition,
      target: { kind: 'rewrite', targetUri: '/design-system/index.html' }
    },
    {
      source: '^/robots\\.txt$',
      condition,
      target: { kind: 'rewrite', targetUri: '/designsystem/robots.txt' }
    },
    {
      source: '^/design-system/?$',
      condition,
      target: { kind: 'redirect', statusCode: 307, targetUri: '/' }
    }
  ];
}

/**
 * aprende.alexendros.dev, con la misma lógica que scripts/aprende-host-routes.mjs:
 * páginas de /aprende en la raíz del subdominio, recursos compartidos tal cual y el
 * resto al apex. Con `redirigirApex`, el apex manda /aprende/… al subdominio.
 * @param {string[]} paginas páginas sin prefijo: '', '3-servicio/'
 * @param {string[]} ficheros ficheros sueltos: 'robots.txt'
 * @param {{ redirigirApex?: boolean }} [opciones]
 */
export function aprendeRoutes(paginas, ficheros, { redirigirApex = false } = {}) {
  const condition = hostIs(HOST_APRENDE);
  const routes = [];
  if (redirigirApex) {
    routes.push({
      source: '^/aprende(?:/(.*))?$',
      condition: hostIs(HOST_APEX),
      target: { kind: 'redirect', statusCode: 308, targetUri: `https://${HOST_APRENDE}/$1` }
    });
  }
  for (const p of paginas) {
    routes.push({
      source: `^/${esc(p)}$`,
      condition,
      target: { kind: 'rewrite', targetUri: `/aprende/${p}index.html` }
    });
  }
  for (const f of ficheros) {
    routes.push({
      source: `^/${esc(f)}$`,
      condition,
      target: { kind: 'rewrite', targetUri: `/aprende/${f}` }
    });
  }
  // En Amplify real una reescritura vuelve a pasar por las rutas con el mismo Host:
  // sin excluir `aprende/`, `/` → `/aprende/index.html` caía en esta redirección al
  // apex y de ahí volvía al subdominio (bucle). El emulador no lo reproduce.
  routes.push({
    source: `^/(?!${[...COMPARTIDOS, 'aprende/'].map(esc).join('|')})(.*)$`,
    condition,
    target: { kind: 'redirect', statusCode: 308, targetUri: `https://${HOST_APEX}/$1` }
  });
  return routes;
}

const isImageRoute = (r) =>
  String(r.source ?? '').includes('_image') ||
  r.target?.kind === 'imageOptimization' ||
  r.fallback?.kind === 'imageOptimization';

/**
 * Aplica todo lo anterior al manifiesto del adaptador (función pura).
 * @param {Record<string, any>} manifest
 * @param {{ vercel: Record<string, any>, paginas?: string[], ficheros?: string[], redirigirApex?: boolean }} opciones
 */
export function completeManifest(
  manifest,
  { vercel, paginas = [], ficheros = [], redirigirApex = false }
) {
  const adapterRoutes = (manifest.routes ?? [])
    .filter((r) => !isImageRoute(r))
    .map((r) => {
      const route = structuredClone(r);
      for (const key of ['target', 'fallback']) {
        if (route[key]?.kind === 'static' && route[key].cacheControl === ADAPTER_HTML_CACHE) {
          route[key].cacheControl = HTML_CACHE_CONTROL;
        }
      }
      return route;
    });
  const { imageSettings: _drop, ...rest } = manifest;
  return {
    ...rest,
    routes: [
      { source: '^/.*$', target: { kind: 'headers' }, headers: globalHeaders(vercel) },
      ...designSystemRoutes(),
      ...aprendeRoutes(paginas, ficheros, { redirigirApex }),
      ...redirectRoutes(vercel),
      // /_image no existe (decisión 0039): estático sin fichero ni fallback → 404,
      // sin llegar al servidor de Astro del cómputo.
      { source: '^/_image(?:/.*)?$', target: { kind: 'static' } },
      ...adapterRoutes
    ]
  };
}

/**
 * El cómputo de Amplify recibe la ruta sin la barra final (`/api/contact/` llega como
 * `/api/contact`) y Astro, con `trailingSlash: 'always'`, la redirige a sí misma en
 * bucle. El CDN ya exige la barra en las páginas, así que se repone antes de Astro:
 * nunca en la raíz, rutas internas (`/_…`) ni ficheros con extensión.
 */
export function restoreTrailingSlash(url) {
  const q = url.indexOf('?');
  const path = q === -1 ? url : url.slice(0, q);
  const rest = q === -1 ? '' : url.slice(q);
  if (path === '' || path.endsWith('/') || path.startsWith('/_')) return url;
  const last = path.slice(path.lastIndexOf('/') + 1);
  if (last.includes('.')) return url;
  return `${path}/${rest}`;
}

export const SLASH_ENTRY = 'restore-trailing-slash.mjs';

/**
 * Instala {@link restoreTrailingSlash} en el cómputo: un módulo propio que parchea
 * `http.Server` y que el punto de entrada importa en su primera línea (los imports
 * ESM se evalúan antes que el cuerpo, así que el parche está antes de arrancar Astro).
 */
function installSlashRestore(computeRoot, entrypoint) {
  const code = `// Generado por scripts/amplify-manifest.mjs: repone la barra final antes de Astro.
import http from 'node:http';
${restoreTrailingSlash.toString()}
const emit = http.Server.prototype.emit;
http.Server.prototype.emit = function (event, req, ...rest) {
  if (event === 'request' && req && typeof req.url === 'string') req.url = restoreTrailingSlash(req.url);
  return emit.call(this, event, req, ...rest);
};
`;
  writeFileSync(join(computeRoot, SLASH_ENTRY), code);
  const entry = join(computeRoot, entrypoint);
  const original = readFileSync(entry, 'utf8');
  const line = `import './${SLASH_ENTRY}';\n`;
  if (!original.startsWith(line)) writeFileSync(entry, line + original);
}

const SHARP_RE = /(?:^|[/\\])(?:@img(?:[/\\]|$)|sharp(?:@|[/\\._-]|$)|libvips)/i;

/** Retira sharp/libvips/@img del cómputo: las imágenes ya se optimizan en el build. */
function stripSharp(computeRoot) {
  let removed = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (SHARP_RE.test(full)) {
        rmSync(full, { recursive: true, force: true });
        removed += 1;
        continue;
      }
      const st = lstatSync(full);
      if (st.isDirectory() && !st.isSymbolicLink()) walk(full);
    }
  };
  if (existsSync(computeRoot)) walk(computeRoot);
  return removed;
}

/**
 * @astrojs/sitemap escribe sitemap-index.xml y sitemap-N.xml en dist/client al final del
 * build, cuando el adaptador de Amplify ya ha copiado los estáticos a .amplify/static.
 * Sin esto el sitemap da 404 en producción. Copia solo ficheros sueltos de la raíz que
 * falten; devuelve sus nombres.
 */
export function copyLateStatics(clientDir, staticDir) {
  if (!existsSync(clientDir) || !existsSync(staticDir)) return [];
  const copied = [];
  for (const name of readdirSync(clientDir)) {
    const from = join(clientDir, name);
    const to = join(staticDir, name);
    if (lstatSync(from).isFile() && !existsSync(to)) {
      copyFileSync(from, to);
      copied.push(name);
    }
  }
  return copied;
}

async function main() {
  const root = '.amplify';
  const manifestPath = join(root, 'deployment-manifest.json');
  if (!existsSync(manifestPath)) {
    console.error(
      `[amplify-manifest] falta ${manifestPath}: ejecuta DEPLOY_TARGET=amplify astro build antes.`
    );
    process.exit(1);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const staticRoot = join(root, manifest.staticAssets ?? 'static');
  const tardios = copyLateStatics(join('dist', 'client'), staticRoot);
  if (tardios.length)
    console.log(`[amplify-manifest] estáticos tardíos copiados: ${tardios.join(', ')}`);
  const aprendeDir = join(staticRoot, 'aprende');
  const { paginas, ficheros } = existsSync(aprendeDir)
    ? paginasConstruidas(aprendeDir)
    : { paginas: [], ficheros: [] };
  const redirigirApex = process.env.APRENDE_SUBDOMINIO === '1';
  const next = completeManifest(manifest, { vercel, paginas, ficheros, redirigirApex });

  const { validateHostingManifest } = await import('@aws-amplifygen3/deployment-manifest');
  const { assertValidRegex } = await import('@aws-amplifygen3/deployment-manifest/regex');
  for (const r of next.routes) assertValidRegex(r.source);
  validateHostingManifest(next);
  for (const c of Object.values(next.compute ?? {})) {
    if (c.directory && c.entrypoint) installSlashRestore(join(root, c.directory), c.entrypoint);
  }
  writeFileSync(manifestPath, `${JSON.stringify(next, null, 2)}\n`);

  let removed = 0;
  for (const c of Object.values(next.compute ?? {})) {
    if (c.directory) removed += stripSharp(join(root, c.directory));
  }
  console.log(
    `[amplify-manifest] ${next.routes.length} rutas (cabeceras, ${redirectRoutes(vercel).length} redirecciones, ${paginas.length} páginas de aprende); sharp/@img retirados del cómputo: ${removed}`
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(`[amplify-manifest] ${err.message}`);
    process.exit(1);
  });
}
