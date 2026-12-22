import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extractThemes } from './contrast-lib.mjs';

describe('extractThemes', () => {
  it('extrae y compara los temas de la copia vendida de VisualManual', () => {
    const css = readFileSync(
      new URL('../src/styles/vendor/visualmanual/tokens.css', import.meta.url),
      'utf8'
    );
    const { light, dark, darkConsistent, darkPartial } = extractThemes(css);

    expect(darkPartial).toBe(false);
    expect(darkConsistent).toBe(true);
    expect(light).toMatchObject({ 'ds-background': 'oklch(1 0 0)' });
    expect(dark).toMatchObject({
      'ds-background': 'oklch(0.17 0.006 85)',
      'ds-ring': 'var(--ds-foreground)'
    });
  });
});
