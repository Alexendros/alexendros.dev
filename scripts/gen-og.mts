// Genera las imágenes sociales y el icono táctil con los tokens y la fuente
// Archivo de la copia vendida de VisualManual. Uso: pnpm gen:og.
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { services } from '../src/content/services';
import { projects } from '../src/content/projects';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'og');
const vendor = join(root, 'src/styles/vendor/visualmanual');
const tokens = readFileSync(join(vendor, 'tokens.css'), 'utf8');
const archivo = readFileSync(join(vendor, 'fonts/Archivo-Variable.woff2')).toString('base64');

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ogHtml(kicker: string, title: string, subtitle: string): string {
  return `<!doctype html><html lang="es" data-theme="light"><meta charset="utf-8"><style>
${tokens}
@font-face { font-family: 'OG'; src: url(data:font/woff2;base64,${archivo}) format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }
* { box-sizing: border-box; margin: 0; }
body { display: flex; flex-direction: column; width: 1200px; height: 630px; padding: 80px;
  background: var(--ds-brand); color: var(--ds-brand-foreground); font-family: 'OG'; }
.k { font-size: 28px; font-weight: 600; }
h1 { margin-top: 32px; font-size: 96px; font-weight: 700; font-stretch: var(--ds-stretch-narrow); line-height: 1; letter-spacing: -0.03em; text-wrap: balance; }
.s { display: -webkit-box; overflow: hidden; max-width: 960px; margin-top: 28px; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
  font-size: 32px; line-height: 1.4; }
.d { margin-top: auto; padding-top: 28px; border-top: 3px solid var(--ds-brand-foreground); font-size: 32px; font-weight: 800; font-stretch: var(--ds-stretch-narrow); }
</style><p class="k">${escapeHtml(kicker)}</p><h1>${escapeHtml(title)}</h1><p class="s">${escapeHtml(subtitle)}</p><p class="d">alexendros.dev</p></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

async function writeOg(relPath: string, kicker: string, title: string, subtitle: string) {
  const out = join(outDir, relPath);
  mkdirSync(dirname(out), { recursive: true });
  await page.setContent(ogHtml(kicker, title, subtitle));
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot())
    .png({ palette: true })
    .toFile(out);
  console.log('Wrote', out);
}

await writeOg(
  'default.png',
  'Alexendros',
  'Servicios informáticos y tecnologías',
  'Revisión técnica, sitios web y software'
);
await writeOg(
  'home.png',
  'Alexendros',
  'Servicios informáticos y tecnologías',
  'Valencia · Sitios web, catálogo, auditoría y software'
);
await writeOg(
  'servicios.png',
  'Servicios',
  'Servicios profesionales',
  'Revisiones técnicas y colaboración por fases'
);
await writeOg(
  'proyectos.png',
  'Referencias',
  'Proyectos realizados',
  'Webs, catálogos y herramientas'
);
await writeOg(
  'contacto.png',
  'Contacto',
  'Contacto y solicitud de propuesta',
  'Respuesta en un día laborable'
);
await writeOg('metodologia.png', 'Metodología', 'Cómo se trabaja', 'Alcance y plazo por escrito');
await writeOg(
  'experiencia.png',
  'Experiencia',
  'Experiencia y trayectoria',
  'Revisión técnica, sitios web y herramientas'
);
for (const s of services) {
  await writeOg(`servicios/${s.slug}.png`, 'Servicio', s.ogTitle, s.short);
}
for (const p of projects) {
  await writeOg(`proyectos/${p.slug}.png`, 'Referencia', p.title, p.short);
}

// Icono táctil: el mismo dibujo; iOS recorta las esquinas.
const favicon = readFileSync(join(root, 'public/favicon.svg'), 'utf8');
await sharp(Buffer.from(favicon), { density: 72 * (180 / 32) })
  .resize(180, 180)
  .png()
  .toFile(join(root, 'public/apple-touch-icon.png'));

await browser.close();
