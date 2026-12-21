import { describe, expect, it } from 'vitest';
import {
  HOST_APEX,
  HOST_APRENDE,
  HOST_DESIGNSYSTEM,
  insertarRutas,
  rutasAprende,
  rutasDesignsystem
} from './aprende-host-routes.mjs';

type Ruta = {
  src?: string;
  dest?: string;
  status?: number;
  handle?: string;
  has?: { type: string; value: string }[];
  headers?: Record<string, string>;
};

const paginas = ['', '1-programa/', '3-servicio/', 'glosario/'];
const rutas: Ruta[] = rutasAprende(paginas, ['robots.txt', 'sitemap.xml']);

/** Simula la primera ruta de host que coincide con una petición. */
function resolver(host: string, path: string) {
  for (const r of rutas) {
    if (!r.has?.some((h) => h.value === host)) continue;
    const m = path.match(new RegExp(r.src!));
    if (!m) continue;
    const sub = (s: string) => s.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? '');
    return r.status ? { status: r.status, location: sub(r.headers!.Location) } : { dest: r.dest };
  }
  return null;
}

describe('aprende-host-routes · apex sin subdominio activo', () => {
  it('no redirige /aprende del apex mientras APRENDE_SUBDOMINIO no esté activo', () => {
    const sin: Ruta[] = rutasAprende(paginas, [], { redirigirApex: false });
    expect(sin.some((r) => r.has?.some((h) => h.value === HOST_APEX))).toBe(false);
    expect(sin.some((r) => r.src === '^/aprende(?:/(.*))?$')).toBe(false);
  });

  it('conserva el enrutado del subdominio aunque el apex no redirija', () => {
    const sin: Ruta[] = rutasAprende(paginas, [], { redirigirApex: false });
    expect(sin.some((r) => r.dest === '/aprende/index.html')).toBe(true);
  });
});

describe('aprende-host-routes', () => {
  it('sirve las páginas de /aprende en la raíz del subdominio', () => {
    expect(resolver(HOST_APRENDE, '/')).toEqual({ dest: '/aprende/index.html' });
    expect(resolver(HOST_APRENDE, '/3-servicio/')).toEqual({
      dest: '/aprende/3-servicio/index.html'
    });
    expect(resolver(HOST_APRENDE, '/glosario/')).toEqual({ dest: '/aprende/glosario/index.html' });
    expect(resolver(HOST_APRENDE, '/robots.txt')).toEqual({ dest: '/aprende/robots.txt' });
    expect(resolver(HOST_APRENDE, '/sitemap.xml')).toEqual({ dest: '/aprende/sitemap.xml' });
  });

  it('deja pasar los recursos compartidos', () => {
    for (const p of [
      '/_astro/a.js',
      '/_vercel/insights/script.js',
      '/api/csp-report/',
      '/og/default.png',
      '/favicon.svg'
    ]) {
      expect(resolver(HOST_APRENDE, p), p).toBeNull();
    }
  });

  it('manda al apex las rutas del portal pedidas en el subdominio', () => {
    expect(resolver(HOST_APRENDE, '/servicios/')).toEqual({
      status: 308,
      location: `https://${HOST_APEX}/servicios/`
    });
  });

  it('redirige /aprende del apex al subdominio', () => {
    expect(resolver(HOST_APEX, '/aprende/')).toEqual({
      status: 308,
      location: `https://${HOST_APRENDE}/`
    });
    expect(resolver(HOST_APEX, '/aprende/3-servicio/')).toEqual({
      status: 308,
      location: `https://${HOST_APRENDE}/3-servicio/`
    });
    expect(resolver(HOST_APEX, '/servicios/')).toBeNull();
  });

  it('inserta antes de filesystem, sin claves internas y de forma idempotente', () => {
    const base = {
      version: 3,
      routes: [{ src: '^/x$' }, { handle: 'filesystem' }, { src: '^/.*$' }]
    };
    const una = insertarRutas(base, rutas);
    const dos = insertarRutas(una, rutas);
    const fs = una.routes.findIndex((r: Ruta) => r.handle === 'filesystem');
    expect(fs).toBe(1 + rutas.length);
    expect(JSON.stringify(una)).not.toContain('aprende-host":');
    expect(dos).toEqual(una);
  });
});

describe('designsystem-host-routes', () => {
  it('sirve un robots.txt propio en el subdominio de la vitrina', () => {
    const rutasDs = rutasDesignsystem();
    expect(rutasDs).toHaveLength(1);
    expect(rutasDs[0]?.has?.[0]?.value).toBe(HOST_DESIGNSYSTEM);
    expect(rutasDs[0]?.dest).toBe('/designsystem/robots.txt');
    const base = {
      version: 3,
      routes: [{ handle: 'filesystem' }]
    };
    const inserted = insertarRutas(base, rutasDs);
    expect(inserted.routes[0]?.dest).toBe('/designsystem/robots.txt');
    expect(JSON.stringify(inserted)).not.toContain('designsystem-host');
  });
});
