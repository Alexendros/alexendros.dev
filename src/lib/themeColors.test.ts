import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { themeBackground } from './themeColors';

const tokens = readFileSync(
  resolve(process.cwd(), 'src/styles/vendor/visualmanual/tokens.css'),
  'utf8'
);

describe('theme-color derivado de VisualManual', () => {
  it('lee el fondo de cada tema de la copia vendida', () => {
    expect(themeBackground(tokens, 'light')).toBe('oklch(1 0 0)');
    expect(themeBackground(tokens, 'dark')).toBe('oklch(0.17 0.006 85)');
  });

  it('falla si el tema no declara fondo', () => {
    expect(() => themeBackground('[data-theme="light"] { --x: 1; }', 'light')).toThrow(/light/);
  });

  it('no duplica literales cromáticos en la sincronización', () => {
    for (const file of [
      'src/lib/themeColors.ts',
      'src/layouts/Layout.astro',
      'src/scripts/themeToggle.ts',
      'src/scripts/theme-init.js'
    ]) {
      const source = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(source.match(/#[0-9a-fA-F]{3,8}\b/g), file).toBeNull();
    }
  });
});
