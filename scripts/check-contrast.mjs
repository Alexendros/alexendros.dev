// Valida el contraste WCAG de los pares de VisualManual que usa el portal.
// Uso: pnpm check:contrast.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractThemes, resolveValue, ratio } from './contrast-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/styles/vendor/visualmanual/tokens.css'), 'utf8');

/** [texto o borde, fondo, mínimo] con los nombres de VisualManual sin `ds-`. */
const PAIRS = [
  ['foreground', 'background', 4.5],
  ['foreground', 'secondary', 4.5],
  ['foreground', 'wash', 4.5],
  ['muted-foreground', 'background', 4.5],
  ['muted-foreground', 'card', 4.5],
  ['muted-foreground', 'secondary', 4.5],
  ['muted-foreground', 'popover', 4.5],
  ['card-foreground', 'card', 4.5],
  ['popover-foreground', 'popover', 4.5],
  ['secondary-foreground', 'secondary', 4.5],
  ['primary-foreground', 'primary', 4.5],
  ['primary-foreground', 'primary-hover', 4.5],
  ['brand-foreground', 'brand', 4.5],
  ['brand-foreground', 'brand-raised', 4.5],
  ['brand-muted', 'brand', 4.5],
  ['brand', 'brand-foreground', 4.5],
  ['destructive-foreground', 'destructive', 4.5],
  ['destructive-foreground', 'destructive-hover', 4.5],
  ...['success', 'warning', 'danger', 'info'].flatMap((state) => [
    [state, `${state}-soft`, 4.5],
    [state, 'background', 4.5],
    [state, 'card', 4.5]
  ]),
  ['border', 'background', 3],
  ['border', 'card', 3],
  ['input', 'background', 3],
  ['ring', 'background', 3],
  ['ring', 'card', 3]
];

let failed = 0;

function validateTheme(label, props) {
  for (const [ink, ground, min] of PAIRS) {
    const [a, b] = [ink, ground].map((name) => resolveValue(`var(--ds-${name})`, props));
    const r = ratio(a, b);
    const ok = r >= min;
    if (!ok) failed += 1;
    console.log(
      `${ok ? 'PASS' : 'FAIL'}  ${label} ${ink}/${ground}: ${r.toFixed(2)}:1 (mínimo ${min}:1)`
    );
  }
}

const { light, dark, darkConsistent } = extractThemes(css);
validateTheme('claro', light);
if (!dark || !darkConsistent) {
  failed += 1;
  console.log('FAIL  tema oscuro: las variantes @media y data-theme faltan o no coinciden');
} else {
  validateTheme('oscuro', dark);
}

if (failed > 0) {
  console.error(`\n${failed} comprobación(es) fallida(s).`);
  process.exit(1);
}
console.log('\nContraste: OK.');
