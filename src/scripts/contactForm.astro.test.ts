import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { Window } from 'happy-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import ContactForm from '../components/ContactForm.astro';

/**
 * Flujo del formulario en el navegador sobre el HTML real del componente
 * (renderizado con la Container API), con `fetch` simulado.
 *
 * El entorno es `node` porque con un entorno de navegador Vite compila el
 * `.astro` para cliente y la Container API no puede renderizarlo. El DOM lo
 * aporta una ventana de happy-dom registrada a mano.
 */

const h = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../lib/tracking/events', () => ({ track: h.track }));
vi.mock('../lib/tracking/attribution', () => ({ currentAttribution: () => 'direct' }));

let markup = '';
let win: Window;

const DOM_GLOBALS = [
  'window',
  'document',
  'history',
  'location',
  'Element',
  'HTMLElement',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'HTMLButtonElement',
  'HTMLAnchorElement',
  'HTMLFormElement',
  'RadioNodeList',
  'FormData',
  'Event',
  'MouseEvent',
  'DOMException',
  'requestAnimationFrame'
] as const;

function installDom(): Window {
  const win = new Window({ url: 'https://alexendros.dev/contacto/' });
  for (const name of DOM_GLOBALS) {
    const value = (win as unknown as Record<string, unknown>)[name];
    vi.stubGlobal(
      name,
      typeof value === 'function' && name === 'requestAnimationFrame' ? value.bind(win) : value
    );
  }
  return win;
}

beforeAll(async () => {
  const container = await AstroContainer.create();
  markup = await container.renderToString(ContactForm, {
    props: { successMessage: 'Mensaje recibido.', errorMessage: 'No se pudo enviar.' }
  });
});

type FetchArgs = [string, RequestInit];
const fetchMock = vi.fn<(...args: FetchArgs) => Promise<Response>>();

function respond(status: number, body: unknown = {}) {
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  );
}

async function mount(search = '') {
  window.history.replaceState(null, '', `/contacto/${search}`);
  document.body.innerHTML = `<h1 id="contact-page-heading" tabindex="-1">Formulario</h1>${markup}`;
  vi.resetModules();
  await import('./contactForm');
  return document.querySelector<HTMLFormElement>('[data-contact-form]')!;
}

function field<T extends HTMLElement = HTMLInputElement>(id: string): T {
  return document.getElementById(id) as T;
}

function fillValid() {
  field('contact-name').value = 'Ana Pérez';
  field('contact-email').value = 'ana@example.com';
  field<HTMLTextAreaElement>('contact-message').value = 'Necesito una tienda para mi negocio.';
  field('contact-consent').checked = true;
  const via = document.querySelector<HTMLInputElement>('input[name="via"]')!;
  via.checked = true;
}

async function submit(form: HTMLFormElement) {
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await vi.waitFor(() => expect(form.getAttribute('aria-busy')).toBe('false'));
  await new Promise((r) => setTimeout(r, 0));
}

function visibleStatus(form: HTMLFormElement): string[] {
  return Array.from(form.querySelectorAll<HTMLElement>('[data-contact-status]'))
    .filter((el) => !el.hidden)
    .map((el) => el.dataset.contactStatus!);
}

function sentBody(call = -1) {
  const [, init] = fetchMock.mock.calls.at(call)!;
  return JSON.parse(String(init.body)) as Record<string, unknown>;
}

describe('contactForm.ts', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    h.track.mockClear();
    win = installDom();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await win.happyDOM.close();
  });

  it('se hidrata una sola vez y muestra el campo de correo', async () => {
    const form = await mount();
    expect(form.dataset.contactInitialized).toBe('true');
    expect(document.documentElement.dataset.contactHydrated).toBe('true');
    expect(document.querySelector<HTMLElement>('[data-contact-email-wrapper]')!.hidden).toBe(false);
  });

  it('prefija motivo, servicio, proyecto, origen, módulos y vía desde la URL', async () => {
    const form = await mount(
      '?motivo=propuestaComercial&servicio=software-a-medida&proyecto=zedazo&origen=home&via=tienda&modulos=inexistente'
    );
    const valor = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    expect(valor('reason')).toBe('propuestaComercial');
    expect(valor('serviceSlug')).toBe('software-a-medida');
    expect(valor('projectSlug')).toBe('zedazo');
    expect(valor('origin')).toBe('home');
    expect(
      document.querySelector<HTMLInputElement>('input[name="via"][value="tienda"]')!.checked
    ).toBe(true);
  });

  it('ignora valores de la URL fuera de las listas permitidas', async () => {
    const form = await mount('?motivo=hack&servicio=portal-inicio&proyecto=otro&origen=spam');
    const valor = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    expect(valor('reason')).toBe('informacionCliente');
    expect(valor('serviceSlug')).toBe('');
    expect(valor('projectSlug')).toBe('');
    expect(valor('origin')).toBe('');
  });

  it('con errores no envía: marca aria-invalid, enlaza el error y muestra el resumen', async () => {
    const form = await mount();
    await submit(form);
    expect(fetchMock).not.toHaveBeenCalled();
    const name = field('contact-name');
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(name.getAttribute('aria-describedby')).toContain('contact-name-error');
    expect(field('contact-name-error').hidden).toBe(false);
    expect(field('contact-vias-error').textContent).toBe('Marcar al menos una opción.');
    const resumen = form.querySelector<HTMLElement>('[data-contact-errors]')!;
    expect(resumen.hidden).toBe(false);
    expect(form.querySelector('[data-contact-error-count]')!.textContent).toMatch(
      /^Hay \d+ errores/
    );
    await vi.waitFor(() => expect(document.activeElement).toBe(name));
  });

  it('envío aceptado: oculta el formulario, enfoca el aviso y mide el éxito una vez', async () => {
    const form = await mount();
    fillValid();
    respond(200, { ok: true, status: 'accepted' });
    await submit(form);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/contact');
    expect((init.headers as Record<string, string>)['Idempotency-Key']).toBeTruthy();
    expect(sentBody()).toMatchObject({
      name: 'Ana Pérez',
      email: 'ana@example.com',
      consent: true
    });
    expect(form.hidden).toBe(true);
    const ok = document.querySelector<HTMLElement>('[data-contact-success]')!;
    expect(ok.hidden).toBe(false);
    expect(ok.textContent).toBe('Mensaje recibido.');
    expect(h.track.mock.calls.map(([e]) => e)).toEqual(['form_submit', 'contact_form_success']);
  });

  it('una respuesta repetida (replay) no cuenta otro éxito', async () => {
    const form = await mount();
    fillValid();
    respond(200, { ok: true, status: 'accepted', replay: true });
    await submit(form);
    expect(h.track.mock.calls.map(([e]) => e)).toEqual(['form_submit']);
  });

  it.each([
    [429, {}, 'rate_limited'],
    [202, { status: 'processing' }, 'processing'],
    [409, { status: 'conflict' }, 'conflict'],
    [503, { status: 'retryable_failure' }, 'unavailable'],
    [503, { status: 'unknown' }, 'unknown'],
    [500, {}, 'error']
  ])('HTTP %i muestra el estado «%s»', async (status, body, esperado) => {
    const form = await mount();
    fillValid();
    respond(status, body);
    await submit(form);
    expect(visibleStatus(form)).toEqual([esperado]);
    expect(form.hidden).toBe(false);
    expect(field<HTMLButtonElement>('contact-name').disabled).toBe(false);
  });

  it('cuerpo no JSON o caída de red muestran error', async () => {
    const form = await mount();
    fillValid();
    fetchMock.mockResolvedValueOnce(new Response('<html>', { status: 200 }));
    await submit(form);
    expect(visibleStatus(form)).toEqual(['error']);
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await submit(form);
    expect(visibleStatus(form)).toEqual(['error']);
  });

  it('una petición abortada por tiempo muestra «timeout»', async () => {
    const form = await mount();
    fillValid();
    fetchMock.mockRejectedValueOnce(new DOMException('abort', 'AbortError'));
    await submit(form);
    expect(visibleStatus(form)).toEqual(['timeout']);
  });

  it('reintentar el mismo contenido reutiliza la clave; cambiarlo genera otra', async () => {
    const form = await mount();
    fillValid();
    respond(503, { status: 'retryable_failure' });
    await submit(form);
    respond(503, { status: 'retryable_failure' });
    await submit(form);
    field<HTMLTextAreaElement>('contact-message').value = 'Otro mensaje distinto y suficiente.';
    respond(503, { status: 'retryable_failure' });
    await submit(form);
    const claves = fetchMock.mock.calls.map(
      ([, init]) => (init.headers as Record<string, string>)['Idempotency-Key']
    );
    expect(claves[0]).toBe(claves[1]);
    expect(claves[2]).not.toBe(claves[0]);
  });

  it('no envía dos veces mientras hay una petición en curso', async () => {
    const form = await mount();
    fillValid();
    let resolver: (r: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((r) => (resolver = r)));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(form.getAttribute('aria-busy')).toBe('true');
    resolver(new Response(JSON.stringify({ status: 'accepted' }), { status: 200 }));
    await vi.waitFor(() => expect(form.getAttribute('aria-busy')).toBe('false'));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('«Otra necesidad» abre su campo y lo vacía al desmarcarla', async () => {
    await mount();
    const otra = field('contact-via-otra');
    const wrap = document.querySelector<HTMLElement>('[data-otra-wrap]')!;
    expect(wrap.hidden).toBe(true);
    otra.checked = true;
    otra.dispatchEvent(new Event('change'));
    expect(wrap.hidden).toBe(false);
    expect(otra.getAttribute('aria-expanded')).toBe('true');
    field('contact-otra').value = 'Algo';
    otra.checked = false;
    otra.dispatchEvent(new Event('change'));
    expect(field('contact-otra').value).toBe('');
  });

  it('el contador del mensaje sigue lo escrito', async () => {
    await mount();
    const msg = field<HTMLTextAreaElement>('contact-message');
    msg.value = 'Hola';
    msg.dispatchEvent(new Event('input'));
    expect(document.querySelector('[data-message-count]')!.textContent).toMatch(/^4 \/ \d+$/);
  });
});
