import { describe, expect, it } from 'vitest';
import {
  LEGACY_CLASSES,
  scanLegacyClasses,
  scanLegacyCss,
  scanRepo,
  scanSource
} from '../../scripts/check-classes.mjs';

describe('check:classes (C-08)', () => {
  it('falla con shadow-lg, /alpha, hex, bg-black y text-white', () => {
    // Concatenar evita que Tailwind escanee literales de clase en el fixture.
    const bad = [
      '<div class="',
      'shadow-' + 'lg',
      ' bg-primary' + '/50',
      ' text-[#' + 'ff0000]',
      ' bg-' + 'black',
      ' text-' + 'white',
      '"></div>'
    ].join('');
    const hits = scanSource(bad, 'fixture.astro');
    const ids = new Set(hits.map((h) => h.id));
    expect(ids.has('shadow-default')).toBe(true);
    expect(ids.has('theme-alpha')).toBe(true);
    expect(ids.has('arbitrary-hex')).toBe(true);
    expect(ids.has('bg-black')).toBe(true);
    expect(ids.has('text-white')).toBe(true);
  });

  it('acepta clases semánticas del design system', () => {
    const ok = `<div class="bg-card text-foreground border-border shadow-none"></div>`;
    expect(scanSource(ok)).toEqual([]);
  });

  it('falla con style=, is:inline e innerHTML', () => {
    expect(
      scanSource('<p style="color:red">x</p>', 's.astro').some((h) => h.id === 'style-attr')
    ).toBe(true);
    expect(
      scanSource('<script is:inline></script>', 'i.astro').some((h) => h.id === 'is-inline')
    ).toBe(true);
    expect(scanSource('el.innerHTML = "x"', 'x.ts').some((h) => h.id === 'inner-html')).toBe(true);
  });
});

describe('check:classes — piezas heredadas migradas a VisualManual', () => {
  it('cubre botones, superficies, insignias y utilidades del sistema anterior', () => {
    expect(LEGACY_CLASSES).toMatchObject({
      card: 'ds-card',
      checkbox: 'ds-checkbox',
      'btn-primary': 'ds-button',
      'surface-raised': 'ds-card',
      'badge-brand': 'ds-badge',
      'text-muted': 'text-muted-foreground'
    });
  });

  it('falla con cada clase heredada en class o class:list', () => {
    for (const name of Object.keys(LEGACY_CLASSES)) {
      const markup = `<div class="p-6 ${name}"></div>`;
      const hits = scanLegacyClasses(markup, 'x.astro');
      expect(hits.map((h) => h.snippet)).toEqual([name]);
      expect(hits[0]?.message).toContain(LEGACY_CLASSES[name as keyof typeof LEGACY_CLASSES]);
    }
    const list = `<li class:list={['menu', cond && 'font-bold']}></li>`;
    expect(scanLegacyClasses(list, 'x.astro').map((h) => h.snippet)).toEqual(['menu']);
    const tpl = '<input class={`checkbox ${styles.x}`} />';
    expect(scanLegacyClasses(tpl, 'x.astro').map((h) => h.snippet)).toEqual(['checkbox']);
  });

  it('acepta las piezas ds-* y nombres que solo contienen la palabra', () => {
    const ok = [
      '<article class="ds-card card-img"></article>',
      '<details class="ds-details"></details>',
      '<ul class="ds-popover" data-menu-button></ul>',
      '<label class="ds-checkbox"><input type="checkbox" /></label>',
      '<Icon name="menu" />',
      '<p>Una card con checkbox y menu en prosa.</p>'
    ].join('\n');
    expect(scanLegacyClasses(ok, 'ok.astro')).toEqual([]);
  });

  it('falla si global.css redefine un selector heredado', () => {
    const css =
      '@layer components {\n  .menu li > a:focus-visible { outline: 0; }\n  .card { border: 0; }\n}';
    expect(scanLegacyCss(css, 'global.css').map((h) => h.snippet)).toEqual(['.card', '.menu']);
  });

  it('ignora ds-*, comentarios, cadenas y nombres más largos en CSS', () => {
    const css = [
      '/* antes: .faq-item y .checkbox */',
      '.ds-card, .ds-checkbox input, .card-img, .menu-icon { color: red; }',
      ".x::after { content: '.card'; }"
    ].join('\n');
    expect(scanLegacyCss(css, 'global.css')).toEqual([]);
  });

  it('el repo real queda limpio de piezas heredadas', () => {
    const hits = scanRepo().filter((h) => h.id === 'legacy-class' || h.id === 'legacy-css');
    expect(hits).toEqual([]);
  });
});
