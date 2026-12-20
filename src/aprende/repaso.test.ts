/**
 * El botón «Repetir el repaso» es solo con JavaScript: nace oculto en el HTML
 * (sin JS no hay corrección y nunca se muestra) y lo gestiona initRepaso.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ = process.cwd();
const astro = readFileSync(join(RAIZ, 'src/aprende/componentes/Repaso.astro'), 'utf8');
const script = readFileSync(join(RAIZ, 'src/aprende/scripts/aprende.ts'), 'utf8');
const css = readFileSync(join(RAIZ, 'src/aprende/aprende.css'), 'utf8');

describe('aprende · repetir el repaso', () => {
  it('el marcado declara un botón outline oculto con data-repetir', () => {
    const boton = astro.match(/<button[^>]*data-repetir[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
    expect(boton).toContain('ds-button--outline');
    expect(boton).toContain('type="button"');
    expect(boton).toMatch(/\shidden[\s>]/);
    expect(boton).toContain('Repetir el repaso');
  });

  it('el CSS mantiene oculto el botón con hidden pese a ds-button', () => {
    expect(css).toMatch(/\.repaso \[data-repetir\]\[hidden\]\s*{\s*display:\s*none/);
  });

  it('initRepaso lo muestra al terminar y reinicia el estado sin eventos nuevos', () => {
    const repaso = script.slice(
      script.indexOf('function initRepaso'),
      script.indexOf('/* ---------- Progreso en el índice')
    );
    expect(repaso).toContain('repetir.hidden = false');
    for (const paso of [
      'delete fs.dataset.respondida',
      'i.disabled = false',
      'i.checked = false',
      "removeAttribute('data-estado')",
      'det.open = false',
      "salida.textContent = ''",
      '.focus()'
    ]) {
      expect(repaso).toContain(paso);
    }
    expect(repaso.match(/track\(/g)).toHaveLength(1);
  });
});
