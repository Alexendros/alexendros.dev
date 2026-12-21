// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Scripts del chrome del sitio: tema, menú móvil, filtro de referencias y cabecera. */

function matchMedia(dark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: dark, addEventListener() {}, removeEventListener() {} }))
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.className = '';
  document.documentElement.removeAttribute('style');
  localStorage.clear();
});

describe('initThemeToggle', () => {
  beforeEach(() => {
    matchMedia(false);
    document.head.innerHTML =
      '<meta name="theme-color" content="#fafafa"><meta name="theme-color" content="#111111">';
    document.body.innerHTML = `
      <input type="checkbox" data-theme-input>
      <button data-theme-toggle>
        <span data-theme-icon="system"></span>
        <span data-theme-icon="light"></span>
        <span data-theme-icon="dark"></span>
      </button>`;
  });

  async function load() {
    vi.resetModules();
    return import('./themeToggle');
  }

  const button = () => document.querySelector<HTMLButtonElement>('[data-theme-toggle]')!;
  const icon = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-theme-icon]'))
      .filter((el) => !el.hidden)
      .map((el) => el.dataset.themeIcon);
  const metas = () =>
    Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')).map(
      (m) => m.content
    );

  it('arranca en sistema sin data-theme y marca html.js', async () => {
    const { initThemeToggle } = await load();
    initThemeToggle();
    expect(document.documentElement.classList.contains('js')).toBe(true);
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(icon()).toEqual(['system']);
    expect(button().getAttribute('aria-label')).toBe('Tema: sistema. Pulsar para oscuro');
    expect(metas()).toEqual(['#fafafa', '#111111']);
  });

  it('recupera el modo guardado y lo aplica', async () => {
    localStorage.setItem('theme', 'dark');
    const { initThemeToggle } = await load();
    initThemeToggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.querySelector<HTMLInputElement>('[data-theme-input]')!.checked).toBe(true);
    expect(document.documentElement.classList.contains('cc--darkmode')).toBe(true);
    expect(metas()).toEqual(['#111111', '#111111']);
  });

  it('ignora valores guardados desconocidos', async () => {
    localStorage.setItem('theme', 'rosa');
    const { initThemeToggle } = await load();
    initThemeToggle();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('el clic avanza el ciclo, guarda y no se registra dos veces', async () => {
    const { initThemeToggle } = await load();
    initThemeToggle();
    initThemeToggle();
    button().click();
    // Con el sistema en claro, «claro» es idéntico y se salta: va a oscuro.
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    button().click();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem('theme')).toBeNull();
  });

  it('si el almacenamiento está bloqueado sigue funcionando', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const { initThemeToggle } = await load();
    expect(() => initThemeToggle()).not.toThrow();
    button().click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it.each([
    ['alexlight', 'light'],
    ['alexdark', 'dark']
  ])('traduce el nombre anterior %s a %s y lo reescribe', async (anterior, actual) => {
    localStorage.setItem('theme', anterior);
    const { initThemeToggle } = await load();
    initThemeToggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe(actual);
    expect(localStorage.getItem('theme')).toBe(actual);
  });

  it('sin botón no hace nada más que marcar html.js', async () => {
    document.body.innerHTML = '';
    const { initThemeToggle } = await load();
    expect(() => initThemeToggle()).not.toThrow();
  });
});

describe('initMobileMenu', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `
      <header><div>
        <button data-menu-button aria-expanded="false">Menú</button>
        <nav id="mobile-nav" hidden><a href="/servicios/">Servicios</a><a href="/referencias/">Referencias</a></nav>
      </div></header>
      <main id="main"><p>Contenido</p></main>
      <footer>Pie</footer>`;
  });

  // Cada test deja su oyente de Escape en document: se cierra el menú al acabar
  // para que el oyente antiguo no capture la tecla del test siguiente.
  afterEach(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  });

  async function setup() {
    vi.resetModules();
    const { initMobileMenu } = await import('./mobileMenu');
    initMobileMenu();
    return {
      btn: document.querySelector<HTMLButtonElement>('[data-menu-button]')!,
      nav: document.getElementById('mobile-nav')!,
      main: document.getElementById('main')!
    };
  }

  it('abre: aria-expanded, foco en el primer enlace y fondo inerte', async () => {
    const { btn, nav, main } = await setup();
    expect(document.documentElement.dataset.headerReady).toBe('true');
    btn.click();
    vi.runAllTimers();
    expect(nav.hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Cerrar menú');
    expect(main.hasAttribute('inert')).toBe(true);
    expect(document.querySelector('footer')!.hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(nav.querySelector('a'));
  });

  it('Escape cierra y devuelve el foco al botón', async () => {
    const { btn, nav, main } = await setup();
    btn.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    vi.runAllTimers();
    expect(nav.hidden).toBe(true);
    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(btn);
  });

  it('otra tecla o Escape con el menú cerrado no hace nada', async () => {
    const { btn, nav } = await setup();
    const esc = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    document.dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(false);
    btn.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(nav.hidden).toBe(false);
  });

  it('clic en un enlace o fuera del menú lo cierra', async () => {
    const { btn, nav } = await setup();
    btn.click();
    nav.querySelector('a')!.addEventListener('click', (e) => e.preventDefault());
    nav.querySelector('a')!.click();
    expect(nav.hidden).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    btn.click();
    document.querySelector('main p')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(nav.hidden).toBe(true);
  });

  it('no se registra dos veces', async () => {
    const { btn, nav } = await setup();
    const { initMobileMenu } = await import('./mobileMenu');
    initMobileMenu();
    btn.click();
    expect(nav.hidden).toBe(false);
  });
});

describe('initReferenceFilter', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div data-ref-filters>
        <button data-filter="all" aria-pressed="true">Todas</button>
        <button data-filter="tienda"><span>Tiendas</span></button>
        <button data-filter="vacio">Vacío</button>
      </div>
      <p data-ref-live></p>
      <ul data-ref-grid>
        <li data-kind="tienda">A</li><li data-kind="portal">B</li><li data-kind="portal">C</li>
      </ul>
      <p data-ref-empty hidden>Nada</p>`;
  });

  const visibles = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-kind]'))
      .filter((el) => !el.hidden)
      .map((el) => el.textContent);

  it('filtra por tipo, marca el botón activo y anuncia el recuento', async () => {
    const { initReferenceFilter } = await import('./referenceFilter');
    initReferenceFilter();
    document
      .querySelector('button[data-filter="tienda"] span')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(visibles()).toEqual(['A']);
    expect(document.querySelector('[data-ref-live]')!.textContent).toBe('1 referencia visible');
    expect(
      document.querySelector('button[data-filter="tienda"]')!.getAttribute('aria-pressed')
    ).toBe('true');
    expect(document.querySelector('button[data-filter="all"]')!.getAttribute('aria-pressed')).toBe(
      'false'
    );
    document.querySelector<HTMLButtonElement>('button[data-filter="all"]')!.click();
    expect(visibles()).toEqual(['A', 'B', 'C']);
    expect(document.querySelector('[data-ref-live]')!.textContent).toBe('3 referencias visibles');
  });

  it('sin resultados oculta la rejilla y muestra el aviso', async () => {
    const { initReferenceFilter } = await import('./referenceFilter');
    initReferenceFilter();
    document.querySelector<HTMLButtonElement>('button[data-filter="vacio"]')!.click();
    expect(document.querySelector<HTMLElement>('[data-ref-grid]')!.hidden).toBe(true);
    expect(document.querySelector<HTMLElement>('[data-ref-empty]')!.hidden).toBe(false);
  });

  it('sin filtros en la página no hace nada', async () => {
    document.body.innerHTML = '';
    const { initReferenceFilter } = await import('./referenceFilter');
    expect(() => initReferenceFilter()).not.toThrow();
  });
});

describe('header.ts (sombra al hacer scroll)', () => {
  it('añade .is-scrolled cuando el sentinel sale de la vista y se desconecta en pagehide', async () => {
    const instancias: Array<{ cb: (e: Array<{ isIntersecting: boolean }>) => void; off: boolean }> =
      [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        off = false;
        constructor(public cb: (e: Array<{ isIntersecting: boolean }>) => void) {
          instancias.push(this);
        }
        observe() {}
        disconnect() {
          this.off = true;
        }
      }
    );
    document.body.innerHTML = '<header id="site-header"></header><div data-header-sentinel></div>';
    vi.resetModules();
    await import('./header');
    const header = document.getElementById('site-header')!;
    instancias[0]!.cb([{ isIntersecting: false }]);
    expect(header.classList.contains('is-scrolled')).toBe(true);
    instancias[0]!.cb([{ isIntersecting: true }]);
    expect(header.classList.contains('is-scrolled')).toBe(false);
    window.dispatchEvent(new Event('pagehide'));
    expect(instancias[0]!.off).toBe(true);
  });

  it('sin IntersectionObserver no falla', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    document.body.innerHTML = '<header id="site-header"></header><div data-header-sentinel></div>';
    vi.resetModules();
    await expect(import('./header')).resolves.toBeDefined();
  });
});
