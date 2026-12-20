/**
 * Sincroniza las cabeceras CSP de vercel.json con buildCsp (SSOT en src/lib/csp.ts).
 * Requiere: node --import tsx scripts/inject-csp-hashes.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cspHeaderValues } from '../src/lib/csp.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function main() {
  const vercelPath = join(root, 'vercel.json');
  const data = JSON.parse(readFileSync(vercelPath, 'utf8'));
  // La efectiva reporta sus bloqueos; la Report-Only (candidata) solo existe si difiere.
  const { enforce, reportOnly, reportingEndpoints } = cspHeaderValues();

  let enforceFound = false;
  for (const group of data.headers ?? []) {
    if (group.source !== '/(.*)') continue;
    const headers = (group.headers ?? []).filter(
      (h) =>
        !['content-security-policy-report-only', 'reporting-endpoints'].includes(
          String(h.key ?? '').toLowerCase()
        )
    );
    const at = headers.findIndex(
      (h) => String(h.key ?? '').toLowerCase() === 'content-security-policy'
    );
    if (at === -1) continue;
    headers[at].value = enforce;
    enforceFound = true;
    const extra = [];
    if (reportOnly) extra.push({ key: 'Content-Security-Policy-Report-Only', value: reportOnly });
    extra.push({ key: 'Reporting-Endpoints', value: reportingEndpoints });
    headers.splice(at + 1, 0, ...extra);
    group.headers = headers;
  }
  if (!enforceFound) {
    console.error('[inject-csp-hashes] no se encontró Content-Security-Policy en vercel.json');
    process.exit(1);
  }
  writeFileSync(vercelPath, `${JSON.stringify(data, null, 2)}\n`);
  console.log(
    `[inject-csp-hashes] vercel.json CSP sincronizada desde buildCsp (sin unsafe-inline; Report-Only: ${reportOnly ? 'candidata' : 'no, coincide con la efectiva'})`
  );
}

main();
