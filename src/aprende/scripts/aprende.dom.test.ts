// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decidir } from '../contenido/selector';

const h = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../../lib/tracking/events', () => ({ track: h.track }));

async function montar(html: string) {
  document.body.innerHTML = `<main data-aprende>${html}</main>`;
  vi.resetModules();
  const { initAprende } = await import('./aprende');
  initAprende();
  return document.querySelector<HTMLElement>('[data-aprende]')!;
}

function elegir(input: HTMLInputElement) {
  input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

beforeEach(() => {
  h.track.mockClear();
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.querySelectorAll('.aprende-tip').forEach((t) => t.remove());
});

describe('initAprende', () => {
  it('sin raíz [data-aprende] no hace nada', async () => {
    document.body.innerHTML = '';
    vi.resetModules();
    const { initAprende } = await import('./aprende');
    expect(() => initAprende()).not.toThrow();
    expect(document.querySelector('.aprende-tip')).toBeNull();
  });
});

describe('definiciones emergentes', () => {
  const html = `
    <p>Un <a href="glosario/#api" class="ds-term" aria-describedby="def-api">API</a> y
    <span class="ds-term" tabindex="0" aria-describedby="def-falta">otro</span>.</p>
    <div id="def-api" hidden>Contrato entre programas. <a href="/x">Más</a></div>`;

  it('al enfocar muestra la copia de la definición, sin enlaces tabulables, y Escape la oculta', async () => {
    await montar(html);
    const term = document.querySelector<HTMLElement>('a.ds-term')!;
    term.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const tip = document.querySelector<HTMLElement>('.aprende-tip')!;
    expect(tip.hidden).toBe(false);
    expect(tip.textContent).toContain('Contrato entre programas.');
    expect(tip.querySelector('a')!.getAttribute('tabindex')).toBe('-1');
    expect(tip.getAttribute('aria-hidden')).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tip.hidden).toBe(true);
  });

  it('un término sin definición no abre nada', async () => {
    await montar(html);
    document
      .querySelector('span.ds-term')!
      .dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(document.querySelector<HTMLElement>('.aprende-tip')!.hidden).toBe(true);
  });

  it('con ratón abre al pasar y cierra con retardo al salir', async () => {
    vi.useFakeTimers();
    await montar(html);
    const term = document.querySelector<HTMLElement>('a.ds-term')!;
    const tip = document.querySelector<HTMLElement>('.aprende-tip')!;
    term.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    expect(tip.hidden).toBe(false);
    term.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }));
    expect(tip.hidden).toBe(false);
    vi.advanceTimersByTime(200);
    expect(tip.hidden).toBe(true);
  });

  it('al tocar, el primer toque muestra la definición y el segundo navega', async () => {
    await montar(html);
    const term = document.querySelector<HTMLElement>('a.ds-term')!;
    const toque = () => {
      term.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 });
      term.dispatchEvent(click);
      return click.defaultPrevented;
    };
    expect(toque()).toBe(true);
    expect(document.querySelector<HTMLElement>('.aprende-tip')!.hidden).toBe(false);
    expect(toque()).toBe(false);
  });
});

describe('copiar código', () => {
  it('copia, avisa y restaura el texto; si falla lo dice', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async (_t: string) => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await montar('<button data-copiar="ls -la">Copiar</button>');
    const b = document.querySelector<HTMLButtonElement>('[data-copiar]')!;
    b.click();
    await vi.waitFor(() => expect(b.textContent).toBe('Copiado'));
    expect(writeText).toHaveBeenCalledWith('ls -la');
    vi.advanceTimersByTime(1600);
    expect(b.textContent).toBe('Copiar');
    writeText.mockRejectedValueOnce(new Error('denegado'));
    b.click();
    await vi.waitFor(() => expect(b.textContent).toBe('No se pudo copiar'));
  });
});

describe('filtro de tablas', () => {
  it('filtra filas sin distinguir mayúsculas y muestra el aviso vacío', async () => {
    await montar(`
      <div data-tabla><input data-filtro>
        <table><tbody><tr><td>Python</td></tr><tr><td>Bash</td></tr></tbody></table>
        <p data-vacia hidden>Sin filas</p></div>`);
    const input = document.querySelector<HTMLInputElement>('[data-filtro]')!;
    const visibles = () =>
      Array.from(document.querySelectorAll<HTMLElement>('tbody tr'))
        .filter((r) => !r.hidden)
        .map((r) => r.textContent);
    input.value = ' PYTH ';
    input.dispatchEvent(new Event('input'));
    expect(visibles()).toEqual(['Python']);
    input.value = 'cobol';
    input.dispatchEvent(new Event('input'));
    expect(visibles()).toEqual([]);
    expect(document.querySelector<HTMLElement>('[data-vacia]')!.hidden).toBe(false);
  });
});

describe('selector', () => {
  const grupo = (name: string, valores: string[]) =>
    valores.map((v) => `<input type="radio" name="${name}" value="${v}">`).join('');
  const html = `
    <form data-selector>
      ${grupo('datos', ['texto', 'apis'])}${grupo('porta', ['host'])}
      ${grupo('mant', ['yo', 'binario'])}${grupo('disparo', ['manual'])}
      <output data-resultado hidden><b data-r="lenguaje"></b><b data-r="solucion"></b><b data-r="motivo"></b></output>
    </form>`;

  it('solo recomienda con las cuatro respuestas, igual que decidir()', async () => {
    await montar(html);
    const radio = (n: string, v: string) =>
      document.querySelector<HTMLInputElement>(`input[name="${n}"][value="${v}"]`)!;
    elegir(radio('datos', 'apis'));
    elegir(radio('porta', 'host'));
    elegir(radio('mant', 'binario'));
    const salida = document.querySelector<HTMLElement>('[data-resultado]')!;
    expect(salida.hidden).toBe(true);
    elegir(radio('disparo', 'manual'));
    const esperado = decidir({ datos: 'apis', porta: 'host', mant: 'binario', disparo: 'manual' });
    expect(salida.hidden).toBe(false);
    expect(document.querySelector('[data-r="lenguaje"]')!.textContent).toBe(esperado.lenguaje);
    expect(document.querySelector('[data-r="motivo"]')!.textContent).toBe(esperado.motivo);
    expect(h.track).toHaveBeenCalledWith('aprende_selector_resuelto', {
      lenguaje: esperado.lenguaje,
      solucion: esperado.solucion
    });
    document.querySelector<HTMLFormElement>('[data-selector]')!.dispatchEvent(new Event('reset'));
    expect(salida.hidden).toBe(true);
  });
});

describe('repaso', () => {
  const pregunta = (n: number) => `
    <fieldset data-correcta="b">
      <label><input type="radio" name="p${n}" value="a">A</label>
      <label><input type="radio" name="p${n}" value="b">B</label>
      <p data-veredicto>Explicación ${n}.</p><details><summary>Por qué</summary></details>
    </fieldset>`;
  const html = `
    <section data-repaso="03" data-total="2">
      ${pregunta(1)}${pregunta(2)}
      <p data-total-texto></p><button data-repetir hidden>Repetir</button>
    </section>`;
  const input = (n: number, v: string) =>
    document.querySelector<HTMLInputElement>(`input[name="p${n}"][value="${v}"]`)!;

  it('corrige cada pregunta una sola vez y da el total al terminar', async () => {
    await montar(html);
    elegir(input(1, 'a'));
    const fs1 = input(1, 'a').closest('fieldset')!;
    expect(fs1.dataset.respondida).toBe('mal');
    expect(input(1, 'a').closest('label')!.dataset.estado).toBe('incorrecta');
    expect(input(1, 'b').closest('label')!.dataset.estado).toBe('correcta');
    expect(fs1.querySelector('[data-veredicto]')!.textContent).toBe('No es esa. Explicación 1.');
    expect(fs1.querySelector('details')!.open).toBe(true);
    expect(input(1, 'b').disabled).toBe(true);
    elegir(input(1, 'b'));
    expect(fs1.dataset.respondida).toBe('mal');
    elegir(input(2, 'b'));
    expect(document.querySelector('[data-total-texto]')!.textContent).toBe('Has acertado 1 de 2.');
    expect(h.track).toHaveBeenCalledWith('aprende_repaso_completado', {
      tema: '03',
      aciertos: 1,
      total: 2
    });
    expect(document.querySelector<HTMLElement>('[data-repetir]')!.hidden).toBe(false);
  });

  it('repetir deja todo como al principio y no vuelve a medir', async () => {
    await montar(html);
    elegir(input(1, 'b'));
    elegir(input(2, 'b'));
    document.querySelector<HTMLButtonElement>('[data-repetir]')!.click();
    expect(input(1, 'b').disabled).toBe(false);
    expect(input(1, 'b').checked).toBe(false);
    expect(document.querySelector('[data-veredicto]')!.textContent).toBe('Explicación 1.');
    expect(document.activeElement).toBe(input(1, 'a'));
    elegir(input(1, 'b'));
    elegir(input(2, 'b'));
    expect(h.track.mock.calls.filter(([e]) => e === 'aprende_repaso_completado')).toHaveLength(1);
  });

  it('guarda el resultado solo si la persona activó el progreso', async () => {
    await montar(html);
    elegir(input(1, 'b'));
    elegir(input(2, 'b'));
    expect(localStorage.getItem('aprende_progreso')).toBeNull();
    localStorage.setItem('aprende_progreso', '{}');
    await montar(html);
    elegir(input(1, 'b'));
    elegir(input(2, 'a'));
    expect(JSON.parse(localStorage.getItem('aprende_progreso')!)).toEqual({
      '03': { aciertos: 1, total: 2 }
    });
  });
});

describe('progreso en el índice', () => {
  const html = `
    <input type="checkbox" data-guardar-progreso>
    <span data-progreso="01" hidden></span><span data-progreso="02" hidden></span>`;

  it('pinta lo guardado y activar/desactivar crea o borra el progreso', async () => {
    localStorage.setItem('aprende_progreso', JSON.stringify({ '01': { aciertos: 3, total: 4 } }));
    await montar(html);
    const casilla = document.querySelector<HTMLInputElement>('[data-guardar-progreso]')!;
    expect(casilla.checked).toBe(true);
    const [uno, dos] = Array.from(document.querySelectorAll<HTMLElement>('[data-progreso]'));
    expect(uno!.hidden).toBe(false);
    expect(uno!.textContent).toBe(' · Repaso: 3 de 4 aciertos');
    expect(dos!.hidden).toBe(true);
    casilla.checked = false;
    casilla.dispatchEvent(new Event('change'));
    expect(localStorage.getItem('aprende_progreso')).toBeNull();
    expect(uno!.hidden).toBe(true);
    casilla.checked = true;
    casilla.dispatchEvent(new Event('change'));
    expect(localStorage.getItem('aprende_progreso')).toBe('{}');
  });

  it('un progreso guardado corrupto se trata como inexistente', async () => {
    localStorage.setItem('aprende_progreso', '{roto');
    await montar(html);
    expect(document.querySelector<HTMLInputElement>('[data-guardar-progreso]')!.checked).toBe(
      false
    );
  });
});

describe('glosario', () => {
  const html = `
    <div data-glosario><input data-buscar><p data-contador></p><p data-sin-resultados hidden>Nada</p>
      <section data-letra="a"><dl><div data-entrada>API: contrato</div><div data-entrada>Árbol: estructura</div></dl></section>
      <section data-letra="b"><dl><div data-entrada>Bash: intérprete</div></dl></section>
    </div>`;

  it('busca sin tildes, oculta letras vacías y mide solo el número de resultados', async () => {
    vi.useFakeTimers();
    await montar(html);
    const input = document.querySelector<HTMLInputElement>('[data-buscar]')!;
    input.value = 'ARBOL';
    input.dispatchEvent(new Event('input'));
    const visibles = Array.from(document.querySelectorAll<HTMLElement>('[data-entrada]'))
      .filter((e) => !e.hidden)
      .map((e) => e.textContent);
    expect(visibles).toEqual(['Árbol: estructura']);
    expect(document.querySelector<HTMLElement>('[data-letra="b"]')!.hidden).toBe(true);
    expect(document.querySelector('[data-contador]')!.textContent).toBe('1 de 3 términos');
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    expect(document.querySelector<HTMLElement>('[data-sin-resultados]')!.hidden).toBe(false);
    vi.advanceTimersByTime(1300);
    expect(h.track).toHaveBeenCalledTimes(1);
    expect(h.track).toHaveBeenCalledWith('aprende_glosario_busqueda', { resultados: 0 });
  });
});

describe('subnavegación', () => {
  it('marca como actual el enlace de la sección visible', async () => {
    const instancias: Array<{
      cb: (e: Array<{ isIntersecting: boolean; target: Element }>) => void;
      vistos: Element[];
    }> = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        vistos: Element[] = [];
        constructor(public cb: (e: Array<{ isIntersecting: boolean; target: Element }>) => void) {
          instancias.push(this);
        }
        observe(el: Element) {
          this.vistos.push(el);
        }
      }
    );
    await montar(`
      <nav data-subnav><ol><li><a href="#uno">Uno</a></li><li><a href="#dos">Dos</a></li></ol></nav>
      <section id="uno"></section><section id="dos"></section>`);
    const io = instancias[0]!;
    expect(io.vistos.map((e) => e.id)).toEqual(['uno', 'dos']);
    io.cb([{ isIntersecting: true, target: document.getElementById('dos')! }]);
    expect(document.querySelector('a[href="#dos"]')!.getAttribute('aria-current')).toBe('location');
    io.cb([{ isIntersecting: true, target: document.getElementById('uno')! }]);
    expect(document.querySelector('a[href="#dos"]')!.hasAttribute('aria-current')).toBe(false);
  });
});
