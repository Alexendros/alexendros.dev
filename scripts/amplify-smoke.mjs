#!/usr/bin/env node
/**
 * Smoke del build de Amplify sobre el emulador oficial del manifiesto
 * (@aws-amplifygen3/deployment-manifest): cabeceras, redirecciones, subdominios,
 * superficie /_image y la API en el cómputo. Sin red: todo contra localhost.
 *
 * Uso (tras build:amplify): node scripts/amplify-smoke.mjs
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { request } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.AMPLIFY_SMOKE_PORT ?? 4799);
const BASE = `http://localhost:${PORT}`;

// El paquete no exporta el emulador: se localiza junto a su entrada ESM (dist/esm/index.js).
const esmDir = dirname(fileURLToPath(import.meta.resolve('@aws-amplifygen3/deployment-manifest')));
const emulator = join(esmDir, 'emulator/hosting-emulator.js');

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
const expectedCsp = vercel.headers
  .find((g) => g.source === '/(.*)')
  .headers.find((h) => h.key === 'Content-Security-Policy').value;

const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(name);
};

/** node:http en lugar de fetch: fetch no deja fijar la cabecera Host. */
function get(path, { host, method = 'GET', body } = {}) {
  const headers = { host: host ?? `localhost:${PORT}` };
  if (body) {
    headers['content-type'] = 'application/json';
    headers['content-length'] = Buffer.byteLength(body);
  }
  return new Promise((resolve, reject) => {
    const req = request({ host: 'localhost', port: PORT, path, method, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({
          status: res.statusCode,
          headers: {
            get: (k) => {
              const v = res.headers[k.toLowerCase()];
              return v === undefined ? null : Array.isArray(v) ? v.join(', ') : String(v);
            },
            has: (k) => res.headers[k.toLowerCase()] !== undefined
          },
          text: async () => text
        });
      });
    });
    req.on('error', reject);
    req.end(body);
  });
}

async function waitUp(child) {
  for (let i = 0; i < 100; i += 1) {
    if (child.exitCode !== null) throw new Error('el emulador terminó al arrancar');
    try {
      await fetch(`${BASE}/robots.txt`);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error('el emulador no respondió');
}

/**
 * El emulador arranca el servidor de cómputo (Astro) aparte y sin avisar: hasta que escucha,
 * lo que no es estático devuelve 502. Una ruta desconocida cae en el cómputo, así que se
 * espera a que deje de dar 502 (máx. 30 s, el startupTimeout del emulador).
 */
async function waitCompute() {
  for (let i = 0; i < 120; i += 1) {
    if ((await get('/no-existe-esta-ruta/')).status !== 502) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('el cómputo no arrancó en 30 s');
}

async function run() {
  const home = await get('/');
  check('/ responde 200', home.status === 200, String(home.status));
  check(
    '/ lleva la CSP de vercel.json',
    home.headers.get('content-security-policy') === expectedCsp
  );
  check(
    '/ lleva HSTS',
    /max-age=63072000/.test(home.headers.get('strict-transport-security') ?? '')
  );
  check('/ lleva X-Frame-Options DENY', home.headers.get('x-frame-options') === 'DENY');
  check(
    '/ con Cache-Control de HTML corto',
    (home.headers.get('cache-control') ?? '').startsWith('public, max-age=0'),
    home.headers.get('cache-control') ?? ''
  );

  const asset = (await home.text()).match(/\/_astro\/[^"']+\.css/)?.[0];
  if (asset) {
    const css = await get(asset);
    check('/_astro inmutable', /immutable/.test(css.headers.get('cache-control') ?? ''));
    check('/_astro con CSP', css.headers.has('content-security-policy'));
  } else {
    check('hay una hoja /_astro en la portada', false, 'sin enlace a /_astro/*.css');
  }

  const redirects = [
    ['/aviso-legal', 301, '/identidad/'],
    ['/aviso-legal/', 301, '/identidad/'],
    ['/metodo/', 308, '/metodologia/'],
    ['/proyectos/zedazo/', 308, '/referencias/zedazo/'],
    ['/servicios/ciberseguridad', 301, '/servicios/'],
    ['/contacto', 308, '/contacto/']
  ];
  for (const [from, status, to] of redirects) {
    const res = await get(from);
    const loc = res.headers.get('location');
    // /aviso-legal: en vercel.json es permanent → 308.
    const want = from.startsWith('/aviso-legal') ? 308 : status;
    check(`${from} → ${want} ${to}`, res.status === want && loc === to, `${res.status} ${loc}`);
  }

  const ds = await get('/', { host: 'designsystem.alexendros.dev' });
  const dsHome = await (await get('/design-system/')).text();
  check('designsystem: / sirve la vitrina', ds.status === 200 && (await ds.text()) === dsHome);
  const dsBack = await get('/design-system/', { host: 'designsystem.alexendros.dev' });
  check(
    'designsystem: /design-system/ → /',
    dsBack.status === 307 && dsBack.headers.get('location') === '/'
  );
  const dsRobots = await get('/robots.txt', { host: 'designsystem.alexendros.dev' });
  const dsRobotsBody = await dsRobots.text();
  check(
    'designsystem: robots.txt propio deniega el host',
    dsRobots.status === 200 &&
      /Disallow:\s*\//.test(dsRobotsBody) &&
      !dsRobotsBody.includes('sitemap-index.xml'),
    dsRobotsBody.slice(0, 80)
  );

  const ap = await get('/3-servicio/', { host: 'aprende.alexendros.dev' });
  check(
    'aprende: /3-servicio/ 200 con CSP',
    ap.status === 200 && ap.headers.has('content-security-policy')
  );
  const apOut = await get('/contacto/', { host: 'aprende.alexendros.dev' });
  check(
    'aprende: /contacto/ → apex',
    apOut.status === 308 && apOut.headers.get('location') === 'https://alexendros.dev/contacto/',
    `${apOut.status} ${apOut.headers.get('location')}`
  );

  for (const path of ['/_image', '/_image/?href=/favicon.svg&w=64']) {
    const img = await get(path);
    check(`sin optimizador ${path} (404)`, img.status === 404, String(img.status));
  }

  const api = await get('/api/contact/', { method: 'POST', body: '{}' });
  check(
    'API /api/contact/ responde desde el cómputo (4xx/503, no 502)',
    api.status !== 502 && api.status >= 400 && api.status < 600,
    String(api.status)
  );
  check('API con cabeceras de seguridad', api.headers.has('content-security-policy'));

  const missing = await get('/no-existe-esta-ruta/');
  check('ruta desconocida → 404', missing.status === 404, String(missing.status));
}

const child = spawn(
  process.execPath,
  [emulator, '--output-dir', '.amplify', '--port', String(PORT)],
  {
    stdio: ['ignore', 'inherit', 'inherit']
  }
);
try {
  await waitUp(child);
  await waitCompute();
  await run();
} catch (err) {
  failures.push(err.message);
  console.error(err);
} finally {
  child.kill('SIGTERM');
}
if (failures.length) {
  console.error(`[amplify-smoke] ${failures.length} fallo(s)`);
  process.exit(1);
}
console.log('[amplify-smoke] ok');
