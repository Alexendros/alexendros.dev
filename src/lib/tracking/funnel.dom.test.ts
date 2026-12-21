// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  analytics: true,
  sendUmami: vi.fn(),
  trackVercel: vi.fn(),
  observers: [] as Array<{
    cb: (entries: Array<{ isIntersecting: boolean; target: Element }>) => void;
    observed: Element[];
  }>
}));

vi.mock('./consent', () => ({ hasConsent: () => h.analytics }));
vi.mock('./umami', () => ({ sendUmami: h.sendUmami }));
vi.mock('@vercel/analytics', () => ({ track: h.trackVercel }));
vi.mock('./attribution', () => ({ currentAttribution: () => 'direct' }));

class FakeObserver {
  observed: Element[] = [];
  constructor(public cb: (entries: Array<{ isIntersecting: boolean; target: Element }>) => void) {
    h.observers.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  unobserve() {}
}

type Events = typeof import('./events');

async function load(): Promise<Events> {
  vi.resetModules();
  return import('./events');
}

function eventos() {
  return h.trackVercel.mock.calls.map(([name, props]) => [name, props]);
}

describe('track y setupFunnelTracking', () => {
  beforeEach(() => {
    h.analytics = true;
    h.observers.length = 0;
    vi.clearAllMocks();
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    delete (window as { __funnelReady?: boolean }).__funnelReady;
    window.history.replaceState(null, '', '/servicios/');
    document.body.innerHTML = `
      <header><a href="/contacto?motivo=propuestaComercial">Contacto</a></header>
      <section id="paquetes" data-track-section="paquetes">
        <a href="/contacto?via=web" data-track-cta="  Pedir web  ">Pedir</a>
        <a href="https://t.me/xAlexendros">Telegram</a>
        <a href="/referencias/">Ver</a>
      </section>
      <footer><a href="/contacto/">  Escribir  </a></footer>`;
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sin consentimiento no envía nada', async () => {
    h.analytics = false;
    const { track } = await load();
    track('cta_click', { label: 'x' });
    expect(h.sendUmami).not.toHaveBeenCalled();
    expect(h.trackVercel).not.toHaveBeenCalled();
  });

  it('page_view va a Umami como visita sin props', async () => {
    const { track } = await load();
    track('page_view', { path: '/' });
    expect(h.sendUmami).toHaveBeenCalledWith(null, {});
    track('form_submit', { step: 1 });
    expect(h.sendUmami).toHaveBeenLastCalledWith('form_submit', { step: 1 });
  });

  it('ctaLocation distingue cabecera, pie, sección y página', async () => {
    const { ctaLocation } = await load();
    const [cabecera, cta, , , pie] = Array.from(document.querySelectorAll('a'));
    expect(ctaLocation(cabecera!)).toBe('cabecera');
    expect(ctaLocation(cta!)).toBe('paquetes');
    expect(ctaLocation(pie!)).toBe('pie');
    const suelto = document.createElement('a');
    document.body.append(suelto);
    expect(ctaLocation(suelto)).toBe('pagina');
  });

  it('emite page_view y view_servicios una sola vez aunque se instale dos veces', async () => {
    const { setupFunnelTracking } = await load();
    setupFunnelTracking();
    setupFunnelTracking();
    expect(eventos()).toEqual([
      ['page_view', { path: '/servicios/', source: 'direct' }],
      ['view_servicios', { path: '/servicios/' }]
    ]);
    document.dispatchEvent(new Event('astro:page-load'));
    expect(eventos().filter(([n]) => n === 'page_view')).toHaveLength(2);
  });

  it('section_view una vez por sección visible', async () => {
    const { setupFunnelTracking } = await load();
    setupFunnelTracking();
    const section = document.querySelector('section')!;
    const obs = h.observers[0]!;
    obs.cb([{ isIntersecting: false, target: section }]);
    obs.cb([{ isIntersecting: true, target: section }]);
    obs.cb([{ isIntersecting: true, target: section }]);
    expect(eventos().filter(([n]) => n === 'section_view')).toEqual([
      ['section_view', { section: 'paquetes', path: '/servicios/' }]
    ]);
  });

  it('contactChannelFromHref: más casos', async () => {
    const { contactChannelFromHref } = await load();
    expect(contactChannelFromHref('  WHATSAPP://send?phone=1 ')).toBe('whatsapp');
    expect(contactChannelFromHref('https://api.whatsapp.com/send')).toBe('whatsapp');
    expect(contactChannelFromHref('https://telegram.me/x')).toBe('telegram');
    expect(contactChannelFromHref('mailto:a@b.es')).toBeNull();
    expect(contactChannelFromHref('https://example.com')).toBeNull();
  });
});
