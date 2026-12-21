#!/usr/bin/env node
/**
 * Guardrail de markup en .astro/.tsx/.ts/.js bajo src/:
 * sombras Tailwind por defecto, /alpha de tema, hex, bg-black/text-white,
 * style=, is:inline e innerHTML.
 * Además: clases heredadas ya sustituidas por VisualManual, prohibidas en
 * atributos class y como selectores en el CSS propio.
 * Uso: pnpm check:classes
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const TARGET_DIRS = ['src'];
const EXT = /\.(astro|tsx|ts|js)$/;

/**
 * Clases heredadas (DaisyUI y sistema propio anterior) sustituidas por VisualManual.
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
  checkbox: 'ds-checkbox',
  btn: 'ds-button',
  'btn-primary': 'ds-button',
  'btn-outline': 'ds-button--outline',
  'btn-ghost': 'ds-button--ghost',
  'btn-square': 'ds-button--icon',
  'btn-sm': 'ds-button--sm',
  'btn-lg': 'ds-button--lg',
  'btn-block': 'w-full',
  'btn-active': 'aria-pressed',
  'surface-raised': 'ds-card',
  'surface-panel': 'ds-card',
  'surface-inset': 'ds-card',
  'badge-brand': 'ds-badge',
  'badge-ghost': 'ds-badge',
  'badge-outline': 'ds-badge',
  'badge-peach': 'ds-badge',
  'badge-sm': 'ds-badge',
  'font-display': 'la fuente única de VisualManual',
  'focus-ring': 'el foco global',
  'radius-surface': 'rounded-ds',
  'text-fg': 'text-foreground',
  'text-muted': 'text-muted-foreground',
  'bg-bg': 'bg-background',
  'bg-subtle': 'bg-secondary',
  'text-step--1': 'text-sm',
  'text-step-0': 'text-base',
  'text-step-1': 'text-md',
  'text-step-2': 'text-lg',
  'text-step-3': 'text-xl'
};

/** Hoja donde vivían las reglas retiradas; no deben volver. */
export const LEGACY_CSS_FILES = ['src/styles/global.css', 'src/styles/extension.css'];

const RULES = [
  {
    id: 'shadow-default',
    re: /\bshadow-(?:sm|md|lg|xl|2xl)\b/,
    message: 'usa shadow-ds, no shadow-(sm|md|lg|xl|2xl)',
    markupOnly: true
  },
  {
    id: 'theme-alpha',
    re: /\b(?:bg|text|border)-(?:background|foreground|primary|secondary|muted|muted-foreground|wash|border|separator|card|danger|scrim)\/\d+\b/,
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
    message: 'text-white prohibido; usa text-primary-foreground / tokens',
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
