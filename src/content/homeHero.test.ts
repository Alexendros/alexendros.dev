import { describe, expect, it } from 'vitest';
import { homeHero } from './home';

describe('contenido del hero de portada', () => {
  it('no conserva campos muertos de terminal (issue #233)', () => {
    // Regresión: `prompt` y `command` no los renderiza ningún componente; si reaparecen, sobran.
    expect(homeHero).not.toHaveProperty('prompt');
    expect(homeHero).not.toHaveProperty('command');
  });

  it('declara las cuatro claves vivas con texto no vacío', () => {
    expect(typeof homeHero.title).toBe('string');
    expect(homeHero.title.trim().length).toBeGreaterThan(0);
    expect(typeof homeHero.lead).toBe('string');
    expect(homeHero.lead.trim().length).toBeGreaterThan(0);
    expect(homeHero.primaryCta.label.trim().length).toBeGreaterThan(0);
    expect(homeHero.primaryCta.href.trim().length).toBeGreaterThan(0);
    expect(homeHero.secondaryCta.label.trim().length).toBeGreaterThan(0);
    expect(homeHero.secondaryCta.href.trim().length).toBeGreaterThan(0);
  });
});
