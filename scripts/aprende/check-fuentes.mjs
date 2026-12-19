#!/usr/bin/env node
/**
 * Comprueba que las fuentes del glosario de /aprende responden.
 * - Error: estado HTTP ≥ 400 o fallo de red tras dos intentos.
 * - Aviso: una búsqueda de Wikipedia que no lleva a un artículo directo.
 * Escribe un resumen en Markdown en $GITHUB_STEP_SUMMARY si existe.
 *
 * Uso: node --import tsx scripts/aprende/check-fuentes.mjs
 */
import { appendFileSync } from 'node:fs';
import { GLOSARIO } from '../../src/aprende/contenido/glosario.ts';

const AGENTE = 'alexendros.dev-check-fuentes/1.0 (+https://aprende.alexendros.dev/)';

async function comprobar(url) {
  let ultimo = '';
  for (let intento = 0; intento < 2; intento++) {
    try {
      const r = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': AGENTE },
        signal: AbortSignal.timeout(15_000)
      });
      if (r.status < 400) return { ok: true, final: r.url };
      ultimo = `HTTP ${r.status}`;
    } catch (e) {
      ultimo = e instanceof Error ? e.message : String(e);
    }
    await new Promise((res) => setTimeout(res, 2_000));
  }
  return { ok: false, motivo: ultimo };
}

const errores = [];
const avisos = [];
const urls = [...new Set(GLOSARIO.map((e) => e.fuente))];
for (let i = 0; i < urls.length; i += 6) {
  const lote = urls.slice(i, i + 6);
  const res = await Promise.all(lote.map(comprobar));
  res.forEach((r, j) => {
    const url = lote[j];
    const termino = GLOSARIO.find((e) => e.fuente === url)?.claves[0] ?? url;
    if (!r.ok) errores.push(`- **${termino}**: ${url} (${r.motivo})`);
    else if (url.includes('Special:Search') && r.final.includes('Special:Search'))
      avisos.push(`- **${termino}**: la búsqueda no lleva a un artículo (${url})`);
  });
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
