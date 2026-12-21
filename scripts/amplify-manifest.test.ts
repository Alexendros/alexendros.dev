import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  HTML_CACHE_CONTROL,
  HOST_DESIGNSYSTEM,
  aprendeRoutes,
  completeManifest,
  copyLateStatics,
  globalHeaders,
  redirectRoutes,
  restoreTrailingSlash,
  sourceRegex,
  statusOf,
  targetUri
} from './amplify-manifest.mjs';

type Route = {
  source: string;
  condition?: { operationType: string; key: string; value: string; operation: string };
  target?: { kind: string; statusCode?: number; targetUri?: string; cacheControl?: string };
  fallback?: { kind: string };
  headers?: Record<string, string>;
};

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));

/** Primera ruta que sirve una petición (las `headers` no son terminales). */
function resolve(routes: Route[], path: string, host = 'alexendros.dev') {
  for (const r of routes) {
    if (r.target?.kind === 'headers') continue;
    if (r.condition && r.condition.value !== host) continue;
    const m = path.match(new RegExp(r.source));
    if (!m) continue;
    const uri = r.target?.targetUri?.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? '');
    return { kind: r.target?.kind, status: r.target?.statusCode, uri };
  }
  return null;
}

describe('amplify-manifest · redirecciones desde vercel.json', () => {
  const routes = redirectRoutes(vercel) as Route[];

  it('traduce patrones y estados como Vercel', () => {
    expect(sourceRegex('/metodo')).toBe('^/metodo/?$');
    expect(sourceRegex('/metodo/')).toBe('^/metodo/?$');
    expect(sourceRegex('/proyectos/:path*')).toBe('^/proyectos/(.*)$');
    expect(targetUri('/proyectos/:path*', '/referencias/:path*')).toBe('/referencias/$1');
    expect(statusOf({ permanent: true })).toBe(308);
    expect(statusOf({ permanent: false })).toBe(307);
    expect(statusOf({ statusCode: 301 })).toBe(301);
  });

  it('cubre todas las redirecciones sin host, con y sin barra final', () => {
    for (const rule of vercel.redirects.filter((r: { has?: unknown }) => !r.has)) {
      const sample = rule.source.replace(':path*', 'algo');
      const hit = resolve(routes, sample);
      expect(hit?.kind, rule.source).toBe('redirect');
      expect(hit?.status, rule.source).toBe(statusOf(rule));
      expect(hit?.uri, rule.source).toBe(rule.destination.replace(':path*', 'algo'));
    }
    expect(resolve(routes, '/proyectos/zedazo/')?.uri).toBe('/referencias/zedazo/');
  });
});

describe('amplify-manifest · subdominios y cabeceras', () => {
  const manifest = {
    version: 1,
    routes: [
      { source: '^/_image/(?:\\/)?$', target: { kind: 'imageOptimization' } },
      { source: '^/$', target: { kind: 'static', cacheControl: 'public, max-age=3600' } },
      {
        source: '^/_astro/.*$',
        target: { kind: 'static', cacheControl: 'public, max-age=31536000, immutable' }
      }
    ],
    compute: {},
    staticAssets: 'static',
    imageSettings: { sizes: [] }
  };
  const out = completeManifest(manifest, {
    vercel,
    paginas: ['', '3-servicio/'],
    ficheros: ['robots.txt'],
    redirigirApex: false
  });
  const routes = out.routes as Route[];

  it('la primera ruta añade las cabeceras globales de vercel.json sin Cache-Control', () => {
    expect(routes[0]?.target?.kind).toBe('headers');
    expect(routes[0]?.headers).toEqual(globalHeaders(vercel));
    expect(Object.keys(routes[0]?.headers ?? {}).map((k) => k.toLowerCase())).not.toContain(
      'cache-control'
    );
    expect(routes[0]?.headers?.['Content-Security-Policy']).toContain("frame-ancestors 'none'");
  });

  it('retira /_image y el ajuste de imágenes; el HTML usa la caché corta de Vercel', () => {
    expect(out).not.toHaveProperty('imageSettings');
    expect(routes.some((r) => r.target?.kind === 'imageOptimization')).toBe(false);
    expect(resolve(routes, '/_image/')).toEqual({
      kind: 'static',
      status: undefined,
      uri: undefined
    });
    expect(routes.find((r) => r.source === '^/$' && !r.condition)?.target?.cacheControl).toBe(
      HTML_CACHE_CONTROL
    );
    expect(routes.find((r) => r.source === '^/_astro/.*$')?.target?.cacheControl).toMatch(
      /immutable/
    );
  });

  it('designsystem sirve la vitrina en / y devuelve /design-system/ a /', () => {
    expect(resolve(routes, '/', HOST_DESIGNSYSTEM)).toMatchObject({
      kind: 'rewrite',
      uri: '/design-system/index.html'
    });
    expect(resolve(routes, '/design-system/', HOST_DESIGNSYSTEM)).toMatchObject({
      kind: 'redirect',
      status: 307,
      uri: '/'
    });
    expect(resolve(routes, '/robots.txt', HOST_DESIGNSYSTEM)).toMatchObject({
      kind: 'rewrite',
      uri: '/designsystem/robots.txt'
    });
    expect(resolve(routes, '/robots.txt')).toBeNull();
  });

  it('aprende sirve sus páginas, deja pasar recursos compartidos y manda el resto al apex', () => {
    const host = 'aprende.alexendros.dev';
    expect(resolve(routes, '/3-servicio/', host)).toMatchObject({
      kind: 'rewrite',
      uri: '/aprende/3-servicio/index.html'
    });
    expect(resolve(routes, '/robots.txt', host)?.uri).toBe('/aprende/robots.txt');
    expect(resolve(routes, '/_astro/x.css', host)?.kind).toBe('static');
    expect(resolve(routes, '/contacto/', host)).toMatchObject({
      status: 308,
      uri: 'https://alexendros.dev/contacto/'
    });
  });

  it('el apex solo redirige /aprende al subdominio con APRENDE_SUBDOMINIO', () => {
    expect(
      aprendeRoutes([''], [], { redirigirApex: false }).some(
        (r) => r.condition?.value === 'alexendros.dev'
      )
    ).toBe(false);
    const con = aprendeRoutes([''], [], { redirigirApex: true }) as Route[];
    expect(resolve(con, '/aprende/glosario/')).toMatchObject({
      status: 308,
      uri: 'https://aprende.alexendros.dev/glosario/'
    });
  });
});

describe('restoreTrailingSlash', () => {
  it('repone la barra que el cómputo de Amplify quita (bucle 301 en /api/contact/)', () => {
    expect(restoreTrailingSlash('/api/contact')).toBe('/api/contact/');
    expect(restoreTrailingSlash('/api/csp-report?d=enforce')).toBe('/api/csp-report/?d=enforce');
    expect(restoreTrailingSlash('/servicios/software-a-medida')).toBe(
      '/servicios/software-a-medida/'
    );
  });

  it('no toca la raíz, rutas con barra, internas ni ficheros', () => {
    expect(restoreTrailingSlash('/')).toBe('/');
    expect(restoreTrailingSlash('/api/contact/')).toBe('/api/contact/');
    expect(restoreTrailingSlash('/_astro/x')).toBe('/_astro/x');
    expect(restoreTrailingSlash('/og/home.png')).toBe('/og/home.png');
    expect(restoreTrailingSlash('/robots.txt?x=1')).toBe('/robots.txt?x=1');
  });
});

describe('aprendeRoutes en Amplify real', () => {
  it('la reescritura a /aprende/… no vuelve a caer en la redirección al apex (bucle)', () => {
    const routes = aprendeRoutes(['', '3-servicio/'], ['robots.txt']);
    const catchAll = routes.at(-1);
    expect(catchAll?.target.kind).toBe('redirect');
    const re = new RegExp(String(catchAll?.source));
    expect(re.test('/aprende/index.html')).toBe(false);
    expect(re.test('/aprende/3-servicio/index.html')).toBe(false);
    expect(re.test('/contacto/')).toBe(true);
  });
});

describe('copyLateStatics', () => {
  it('copia a la salida de Amplify el sitemap que se escribe tras el adaptador', () => {
    const base = mkdtempSync(join(tmpdir(), 'amplify-late-'));
    const client = join(base, 'client');
    const stat = join(base, 'static');
    mkdirSync(join(client, 'sub'), { recursive: true });
    mkdirSync(stat);
    writeFileSync(join(client, 'sitemap-index.xml'), '<sitemapindex/>');
    writeFileSync(join(client, 'robots.txt'), 'nuevo');
    writeFileSync(join(stat, 'robots.txt'), 'original');
    expect(copyLateStatics(client, stat)).toEqual(['sitemap-index.xml']);
    expect(readFileSync(join(stat, 'sitemap-index.xml'), 'utf8')).toBe('<sitemapindex/>');
    expect(readFileSync(join(stat, 'robots.txt'), 'utf8')).toBe('original');
  });
});
