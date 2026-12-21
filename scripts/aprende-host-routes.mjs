#!/usr/bin/env node
/**
 * Enrutado de aprende.alexendros.dev en la salida de Vercel (Build Output API).
 *
 * Se insertan rutas condicionadas por host ANTES de la fase `filesystem`, así
 * que ganan a los ficheros estáticos del apex (por ejemplo, `/` o `/robots.txt`):
 *  1. apex `alexendros.dev/aprende/…` → 308 a `aprende.alexendros.dev/…`, solo con
 *     `APRENDE_SUBDOMINIO=1` (el dominio debe estar enlazado en Vercel; sin la
 *     variable /aprende se sirve en el apex y no queda un 404 en producción);
 *  2. en el subdominio, las páginas de /aprende se sirven desde `/aprende/…`;
 *  3. en el subdominio, recursos compartidos (_astro, _vercel, api, og, iconos)
 *     pasan sin tocar;
 *  4. en el subdominio, cualquier otra ruta (cabecera y pie del portal) → 308 al apex.
 * Las vistas previas *.vercel.app y el entorno local no coinciden con ningún
 * host: allí /aprende/ se sirve tal cual.
 *
 * Uso (tras `astro build`): node scripts/aprende-host-routes.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const HOST_APRENDE = 'aprende.alexendros.dev';
export const HOST_APEX = 'alexendros.dev';
export const HOST_DESIGNSYSTEM = 'designsystem.alexendros.dev';
export const MARCA = 'aprende-host';
export const MARCA_DESIGNSYSTEM = 'designsystem-host';

const COMPARTIDOS = ['_astro/', '_vercel/', 'api/', 'og/', 'favicon.svg', 'apple-touch-icon.png'];
const RUTA_APEX = '^/aprende(?:/(.*))?$';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param {string[]} paginas páginas de /aprende sin prefijo: '', '3-servicio/', 'glosario/'
 * @param {string[]} ficheros ficheros sueltos: 'robots.txt', 'sitemap.xml'
 * @param {{ redirigirApex?: boolean }} [opciones] redirigir el apex al subdominio
 */
export function rutasAprende(paginas, ficheros, { redirigirApex = true } = {}) {
  const host = [{ type: 'host', value: HOST_APRENDE }];
  const rutas = redirigirApex
    ? [
        {
          src: RUTA_APEX,
          has: [{ type: 'host', value: HOST_APEX }],
          headers: { Location: `https://${HOST_APRENDE}/$1` },
          status: 308,
          [MARCA]: true
        }
      ]
    : [];
  for (const p of paginas) {
    rutas.push({ src: `^/${esc(p)}$`, has: host, dest: `/aprende/${p}index.html`, [MARCA]: true });
  }
  for (const f of ficheros) {
    rutas.push({ src: `^/${esc(f)}$`, has: host, dest: `/aprende/${f}`, [MARCA]: true });
  }
  rutas.push({
    src: `^/(?!${COMPARTIDOS.map(esc).join('|')})(.*)$`,
    has: host,
    headers: { Location: `https://${HOST_APEX}/$1` },
    status: 308,
    [MARCA]: true
  });
  return rutas;
}

/** En el subdominio de la vitrina, `/robots.txt` no puede ser el del apex. */
export function rutasDesignsystem() {
  return [
    {
      src: '^/robots\\.txt$',
      has: [{ type: 'host', value: HOST_DESIGNSYSTEM }],
      dest: '/designsystem/robots.txt',
      [MARCA_DESIGNSYSTEM]: true
    }
  ];
}

const esPropia = (r) =>
  r.src === RUTA_APEX ||
  r.has?.some((h) => h.value === HOST_APRENDE || h.value === HOST_DESIGNSYSTEM);

/** Inserta las rutas antes de la fase filesystem; idempotente. Sin la marca en la salida. */
export function insertarRutas(config, rutas) {
  const limpias = config.routes.filter((r) => !esPropia(r));
  const i = limpias.findIndex((r) => r.handle === 'filesystem');
  if (i < 0) throw new Error('config.json sin fase filesystem');
  const sinMarca = rutas.map(({ [MARCA]: _m, [MARCA_DESIGNSYSTEM]: _d, ...r }) => ({ ...r }));
  limpias.splice(i, 0, ...sinMarca);
  return { ...config, routes: limpias };
}

export function paginasConstruidas(dir) {
  const paginas = existsSync(join(dir, 'index.html')) ? [''] : [];
  const ficheros = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory() && existsSync(join(p, 'index.html'))) paginas.push(`${e}/`);
    else if (/\.(txt|xml)$/.test(e)) ficheros.push(e);
  }
  return { paginas: paginas.sort(), ficheros: ficheros.sort() };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const out = '.vercel/output';
  const dir = join(out, 'static', 'aprende');
  if (!existsSync(dir)) {
    console.error(`[aprende-host-routes] falta ${dir}: ejecuta astro build antes.`);
    process.exit(1);
  }
  const { paginas, ficheros } = paginasConstruidas(dir);
  const ruta = join(out, 'config.json');
  const config = JSON.parse(readFileSync(ruta, 'utf8'));
  const redirigirApex = process.env.APRENDE_SUBDOMINIO === '1';
  const nuevo = insertarRutas(config, [
    ...rutasDesignsystem(),
    ...rutasAprende(paginas, ficheros, { redirigirApex })
  ]);
  writeFileSync(ruta, `${JSON.stringify(nuevo, null, 2)}\n`);
  console.log(
    `[aprende-host-routes] ${paginas.length} páginas y ${ficheros.length} ficheros enrutados para ${HOST_APRENDE}`
  );
}
