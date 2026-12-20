#!/usr/bin/env node
/**
 * Guardrail de markup en .astro/.tsx/.ts/.js bajo src/:
 * sombras Tailwind por defecto, /alpha de tema, hex, bg-black/text-white,
 * style=, is:inline e innerHTML.
 * Además: clases btn* directas en superficies de conversión protegidas
 * (Hero + ContactCta); no escanea Button.astro ni design-system.
 * Y piezas heredadas ya migradas a VisualManual (faq-item, card*, menu,
 * checkbox): prohibidas en atributos class y como selectores en global.css.
 * Uso: pnpm check:classes
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const TARGET_DIRS = ['src'];
const EXT = /\.(astro|tsx|ts|js)$/;

/** Markup fuente donde está prohibido usar clases btn* sin Button.astro. */
export const PROTECTED_BTN_SURFACES = [
  'src/components/sections/Hero.astro',
  'src/components/sections/ContactCta.astro'
];

/**
 * Excepciones documentadas en diseno.md (sin gate).
 * Mantener alineado con la lista blanca del contrato.
 */
export const BTN_WHITELIST_EXCEPTIONS = [
  'Header.astro',
  'SkipLink.astro',
  'ContactForm.astro',
  'Paquetes.astro',
  'Servicios.astro',
  'Referencias.astro',
  'Metodo.astro'
];

/**
 * Clases heredadas (DaisyUI) sustituidas por piezas de VisualManual.
 * Se comparan como token exacto: `card` no casa con `ds-card` ni `card-img`.
 */
export const LEGACY_CLASSES = {
  'faq-item': 'ds-details',
  card: 'ds-card',
  'card-body': 'ds-card',
  'card-title': 'ds-card',
  'card-actions': 'ds-card',
  menu: 'ds-popover',
  'menu-horizontal': 'ds-popover',
  checkbox: 'ds-checkbox'
};

/** Hoja donde vivían las reglas retiradas; no deben volver. */
export const LEGACY_CSS_FILES = ['src/styles/global.css'];

const RULES = [
  {
    id: 'shadow-default',
    re: /\bshadow-(?:sm|md|lg|xl|2xl)\b/,
    message: 'usa var(--shadow-*) / clase propia, no shadow-(sm|md|lg|xl|2xl)',
    markupOnly: true
  },
  {
    id: 'theme-alpha',
    re: /\b(?:bg|text|border)-(?:bg|fg|primary|primaryHover|primarySoft|primaryGhost|muted|border|card|ink|danger|subtle|scrim)\/\d+\b/,
    message: 'Tailwind v3 no aplica /N sobre var(); usa color-mix o token',
    markupOnly: true
  },
  {
    id: 'arbitrary-hex',
    re: /\[[^\]]*?#[0-9a-fA-F]{3,8}[^\]]*?\]/,
    message: 'hex arbitrario en clase; usa tokens semánticos',
    markupOnly: true
  },
  {
    id: 'bg-black',
    re: /\bbg-black\b/,
    message: 'bg-black prohibido; usa tokens',
    markupOnly: true
  },
  {
    id: 'text-white',
    re: /\btext-white\b/,
    message: 'text-white prohibido; usa text-ink / tokens',
    markupOnly: true
  },
  {
    id: 'style-attr',
    re: /\bstyle\s*=/,
    message: 'atributo style= prohibido; usa clases o CSS',
    markupOnly: true
  },
  {
    id: 'is-inline',
    re: /\bis:inline\b/,
    message: 'is:inline prohibido (JSON-LD va sin is:inline en la página)',
    markupOnly: false
  },
  {
    id: 'inner-html',
    re: /\.innerHTML\b/,
    message: 'innerHTML prohibido; usa DOM APIs o <template>',
    markupOnly: false
  }
];

/** Clases DaisyUI de botón usadas en atributos class / class:list. */
const BTN_DIRECT_RE = /\b(?:btn-primary|btn-outline|btn-ghost|btn-lg|btn-sm|btn-block|btn)\b/;

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, files);
    else if (EXT.test(name) && !/\.test\.(ts|tsx|js)$/.test(name)) files.push(p);
  }
  return files;
}

function stripFrontmatterAndScripts(source) {
  return source
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\b[^>]*>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\b[^>]*>/gi, ' ');
}

/** Solo valores de class / class:list (evita falsos positivos en texto o comentarios). */
function extractClassAttrValues(markup) {
  const values = [];
  const re = /\bclass(?::list)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([\s\S]*?)\})/g;
  let m;
  while ((m = re.exec(markup))) {
    values.push(m[1] ?? m[2] ?? m[3] ?? '');
  }
  return values.join(' ');
}

export function scanSource(source, fileLabel = 'input') {
  const hits = [];
  const markup = stripFrontmatterAndScripts(source);
  for (const rule of RULES) {
    const haystack = rule.markupOnly ? markup : source;
    rule.re.lastIndex = 0;
    if (!rule.re.test(haystack)) continue;
    rule.re.lastIndex = 0;
    const m = haystack.match(rule.re);
    hits.push({ file: fileLabel, id: rule.id, snippet: m?.[0] ?? '', message: rule.message });
  }
  return hits;
}

/**
 * Detecta literales btn* en atributos class del markup fuente de superficies protegidas.
 * No aplica a Button.astro ni a páginas de design-system (el componente emite btn* internamente).
 */
export function scanProtectedBtnSurfaces(source, fileLabel) {
  const normalized = fileLabel.replace(/\\/g, '/');
  if (/Button\.astro$/.test(normalized) || /(?:^|\/)design-system/.test(normalized)) {
    return [];
  }
  const protectedPath = PROTECTED_BTN_SURFACES.find(
    (p) => normalized === p || normalized.endsWith('/' + p) || normalized.endsWith(p)
  );
  if (!protectedPath) return [];

  const markup = stripFrontmatterAndScripts(source);
  const classHaystack = extractClassAttrValues(markup);
  BTN_DIRECT_RE.lastIndex = 0;
  if (!BTN_DIRECT_RE.test(classHaystack)) return [];
  BTN_DIRECT_RE.lastIndex = 0;
  const m = classHaystack.match(BTN_DIRECT_RE);
  return [
    {
      file: fileLabel,
      id: 'btn-direct',
      snippet: m?.[0] ?? 'btn',
      message: `clase btn directa prohibida en ${protectedPath}; usa Button.astro`
    }
  ];
}

/** Tokens de clase exactos en class / class:list del markup fuente. */
export function scanLegacyClasses(source, fileLabel = 'input') {
  const tokens = new Set(
    extractClassAttrValues(stripFrontmatterAndScripts(source)).match(/[\w-]+/g) ?? []
  );
  const hits = [];
  for (const [legacy, replacement] of Object.entries(LEGACY_CLASSES)) {
    if (!tokens.has(legacy)) continue;
    hits.push({
      file: fileLabel,
      id: 'legacy-class',
      snippet: legacy,
      message: `clase heredada retirada; usa ${replacement} (VisualManual)`
    });
  }
  return hits;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
}

/** Selectores `.clase` heredados definidos de nuevo en una hoja CSS. */
export function scanLegacyCss(css, fileLabel = 'input.css') {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""');
  const hits = [];
  for (const [legacy, replacement] of Object.entries(LEGACY_CLASSES)) {
    const re = new RegExp(`\\.${escapeRegExp(legacy)}(?![\\w-])`);
    const m = code.match(re);
    if (!m) continue;
    hits.push({
      file: fileLabel,
      id: 'legacy-css',
      snippet: m[0],
      message: `selector heredado retirado; usa ${replacement} (VisualManual)`
    });
  }
  return hits;
}

export function scanRepo(root = ROOT) {
  const files = [];
  for (const d of TARGET_DIRS) walk(join(root, d), files);
  const hits = [];
  for (const file of files) {
    const rel = relative(root, file);
    const source = readFileSync(file, 'utf8');
    hits.push(...scanSource(source, rel));
    hits.push(...scanProtectedBtnSurfaces(source, rel));
    hits.push(...scanLegacyClasses(source, rel));
  }
  for (const rel of LEGACY_CSS_FILES) {
    hits.push(...scanLegacyCss(readFileSync(join(root, rel), 'utf8'), rel));
  }
  return hits;
}

const invokedAsCli =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (invokedAsCli) {
  const hits = scanRepo();
  if (hits.length) {
    console.error('check:classes — clases prohibidas:');
    for (const h of hits) {
      console.error(`  ${h.file}: ${h.id} «${h.snippet}» — ${h.message}`);
    }
    process.exit(1);
  }
  console.log('check:classes OK');
}
