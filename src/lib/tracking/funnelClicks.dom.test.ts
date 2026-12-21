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

describe('setupFunnelTracking: clics (fichero propio: los oyentes de document persisten)', () => {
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

  it('clics: canal directo, CTA marcado, enlace a contacto y el resto se ignora', async () => {
    const { setupFunnelTracking } = await load();
    setupFunnelTracking();
    h.trackVercel.mockClear();
    const [cabecera, cta, telegram, otro, pie] = Array.from(document.querySelectorAll('a'));
    for (const a of [telegram, cta, cabecera, otro, pie]) {
      a!.addEventListener('click', (e) => e.preventDefault(), { once: true });
      a!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    expect(eventos()).toEqual([
      ['contact_click', { channel: 'telegram', path: '/servicios/' }],
      ['cta_click', { label: 'Pedir web', location: 'paquetes' }],
      ['cta_click', { label: 'Contacto', location: 'cabecera' }],
      ['cta_click', { label: 'Escribir', location: 'pie' }]
    ]);
  });
});
