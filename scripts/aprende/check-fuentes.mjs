#!/usr/bin/env node
/**
 * Comprueba que las fuentes del glosario de /aprende responden.
 * - Error: estado HTTP ≥ 400 o fallo de red tras varios intentos. Una petición
 *   a la vez por host; reintenta 429 y 5xx respetando Retry-After.
 * - Aviso: una búsqueda de Wikipedia que no lleva a un artículo directo.
 * Escribe un resumen en Markdown en $GITHUB_STEP_SUMMARY si existe.
 *
 * Uso: node --import tsx scripts/aprende/check-fuentes.mjs
 */
import { appendFileSync } from 'node:fs';
import { GLOSARIO } from '../../src/aprende/contenido/glosario.ts';
import { comprobarTodas } from './fuentes-lib.ts';

const errores = [];
const avisos = [];
const urls = [...new Set(GLOSARIO.map((e) => e.fuente))];
const resultados = await comprobarTodas(urls);
for (const url of urls) {
  const r = resultados.get(url);
  const termino = GLOSARIO.find((e) => e.fuente === url)?.claves[0] ?? url;
  if (!r.ok) errores.push(`- **${termino}**: ${url} (${r.motivo})`);
  else if (url.includes('Special:Search') && r.final.includes('Special:Search'))
    avisos.push(`- **${termino}**: la búsqueda no lleva a un artículo (${url})`);
}

const resumen = [
  `## Fuentes del glosario de /aprende`,
  `${urls.length} fuentes comprobadas · ${errores.length} con error · ${avisos.length} avisos`,
  ...(errores.length ? ['', '### Errores', ...errores] : []),
  ...(avisos.length ? ['', '### Avisos', ...avisos] : [])
].join('\n');
console.log(resumen);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${resumen}\n`);
process.exit(errores.length ? 1 : 0);
