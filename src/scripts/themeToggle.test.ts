import { describe, expect, it } from 'vitest';
import { labelFor, nextThemeMode, resolvesDark } from './themeToggle';

describe('resolvesDark', () => {
  it('respeta forzados y el esquema del sistema', () => {
    expect(resolvesDark('dark', false)).toBe(true);
    expect(resolvesDark('light', true)).toBe(false);
    expect(resolvesDark('system', true)).toBe(true);
    expect(resolvesDark('system', false)).toBe(false);
  });
});

describe('nextThemeMode', () => {
  it('con OS claro: sistema → oscuro → sistema (salta claro idéntico)', () => {
    expect(nextThemeMode('system', false)).toBe('dark');
    expect(nextThemeMode('dark', false)).toBe('system');
    expect(nextThemeMode('light', false)).toBe('dark');
  });

  it('con OS oscuro: sistema → claro → oscuro → claro (salta sistema idéntico a oscuro)', () => {
    expect(nextThemeMode('system', true)).toBe('light');
    expect(nextThemeMode('light', true)).toBe('dark');
    expect(nextThemeMode('dark', true)).toBe('light');
  });

  it('cada paso cambia el aspecto resuelto', () => {
    for (const prefersDark of [false, true]) {
      for (const mode of ['system', 'light', 'dark'] as const) {
        const next = nextThemeMode(mode, prefersDark);
        expect(resolvesDark(next, prefersDark)).not.toBe(resolvesDark(mode, prefersDark));
      }
    }
  });
});

describe('labelFor', () => {
  it('anuncia el destino real del siguiente clic', () => {
    expect(labelFor('system', false)).toBe('Tema: sistema. Pulsar para oscuro');
    expect(labelFor('system', true)).toBe('Tema: sistema. Pulsar para claro');
    expect(labelFor('dark', true)).toBe('Tema: oscuro. Pulsar para claro');
  });
});
