#!/usr/bin/env node
/**
 * Comprueba que las fuentes del glosario de /aprende responden.
 * - Error: estado HTTP ≥ 400 o fallo de red tras varios intentos, o URL que no
 *   se pudo comprobar (plazo global agotado o cortacircuitos del host). Una
 *   petición a la vez por host; reintenta 429 y 5xx respetando Retry-After.
 * - Aviso: servidor que limita (Retry-After por encima del tope o 429
 *   persistente) o búsqueda de Wikipedia que no lleva a un artículo directo.
 *   Los avisos no hacen fallar el job.
 * Plazo global: FUENTES_PLAZO_MS (por defecto 10 min, por debajo del
 * timeout-minutes del workflow), para escribir siempre el informe.
 * Escribe un resumen en Markdown en $GITHUB_STEP_SUMMARY si existe.
 *
 * Uso: node --import tsx scripts/aprende/check-fuentes.mjs
 */
import { appendFileSync } from 'node:fs';
import { GLOSARIO } from '../../src/aprende/contenido/glosario.ts';
import { PLAZO_POR_DEFECTO_MS, comprobarTodas, esAviso } from './fuentes-lib.ts';

const errores = [];
const avisos = [];
const urls = [...new Set(GLOSARIO.map((e) => e.fuente))];
const plazoMs = Number(process.env.FUENTES_PLAZO_MS) || PLAZO_POR_DEFECTO_MS;
const resultados = await comprobarTodas(urls, { plazoMs });
for (const url of urls) {
  const r = resultados.get(url);
  const termino = GLOSARIO.find((e) => e.fuente === url)?.claves[0] ?? url;
  if (esAviso(r)) avisos.push(`- **${termino}**: ${url} (${r.motivo})`);
  else if (!r.ok) errores.push(`- **${termino}**: ${url} (${r.motivo})`);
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
