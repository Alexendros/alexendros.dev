import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { Window } from 'happy-dom';
import { beforeAll, describe, expect, it } from 'vitest';
import ContactForm from './ContactForm.astro';
import Footer from './Footer.astro';
import PageHead from './PageHead.astro';
import Paquetes from './Paquetes.astro';
import Layout from '../layouts/Layout.astro';
import { contactViaIds, fieldLabels } from '../lib/contactModel';
import { paqueteContactoHref, paquetesVisibles, precioTexto } from '../content/paquetes';
import { site } from '../content/site';

/**
 * Contrato del HTML de los componentes clave (Container API). No repite los e2e:
 * comprueba que el marcado sale de las fuentes de verdad y que los scripts y el
 * servidor encuentran lo que esperan.
 */

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

function parse(html: string) {
  const win = new Window({ url: 'https://alexendros.dev/' });
  win.document.write(html);
  return win.document as unknown as Document;
}

async function render(
  component: Parameters<AstroContainer['renderToString']>[0],
  options: Parameters<AstroContainer['renderToString']>[1] = {}
) {
  return parse(await container.renderToString(component, options));
}

describe('ContactForm.astro', () => {
  let doc: Awaited<ReturnType<typeof render>>;
  beforeAll(async () => {
    doc = await render(ContactForm, {
      props: { successMessage: 'Recibido', errorMessage: 'Error' }
    });
  });

  it('tiene un control con nombre para cada campo que valida el servidor', () => {
    const form = doc.querySelector('form[data-contact-form]')!;
    const nombres = new Set(
      Array.from(form.querySelectorAll('[name]')).map((el) => el.getAttribute('name'))
    );
    for (const campo of Object.keys(fieldLabels)) {
      const nombre = campo === 'vias' ? 'via' : campo;
      expect(nombres, campo).toContain(nombre);
    }
    expect(nombres).toContain('website');
  });

  it('cada control visible tiene su <label> y los obligatorios lo marcan', () => {
    const controles = doc.querySelectorAll<HTMLInputElement>(
      'form input:not([type="hidden"]), form textarea'
    );
    expect(controles.length).toBeGreaterThan(5);
    for (const c of Array.from(controles)) {
      const etiquetado = (c.id && doc.querySelector(`label[for="${c.id}"]`)) || c.closest('label');
      expect(etiquetado, c.id || c.getAttribute('name') || '').toBeTruthy();
    }
    for (const id of ['contact-name', 'contact-email', 'contact-message', 'contact-consent']) {
      expect(doc.getElementById(id)!.hasAttribute('required'), id).toBe(true);
    }
  });

  it('las vías son las del modelo y llevan su id para el foco de error', () => {
    const vias = Array.from(doc.querySelectorAll<HTMLInputElement>('input[name="via"]')).map(
      (i) => i.value
    );
    expect(vias.length).toBeGreaterThan(0);
    for (const v of vias) expect(contactViaIds).toContain(v);
    for (const v of vias) expect(doc.getElementById(`contact-via-${v}`), v).toBeTruthy();
  });

  it('existen los huecos de error, estado y éxito que usa contactForm.ts', () => {
    for (const id of [
      'contact-name-error',
      'contact-email-error',
      'contact-message-error',
      'contact-consent-error',
      'contact-vias-error',
      'contact-message-count'
    ]) {
      expect(doc.getElementById(id), id).toBeTruthy();
    }
    const estados = Array.from(doc.querySelectorAll<HTMLElement>('[data-contact-status]')).map(
      (e) => e.dataset.contactStatus
    );
    expect(estados.sort()).toEqual(
      [
        'conflict',
        'error',
        'loading',
        'processing',
        'rate_limited',
        'timeout',
        'unavailable',
        'unknown'
      ].sort()
    );
    const ok = doc.querySelector<HTMLElement>('[data-contact-success]')!;
    expect(ok.getAttribute('role')).toBe('status');
    expect(ok.dataset.successMessage).toBe('Recibido');
  });

  it('el honeypot no es accesible ni tabulable', () => {
    const trampa = doc.getElementById('contact-website')!;
    expect(trampa.getAttribute('tabindex')).toBe('-1');
    expect(trampa.closest('[aria-hidden="true"]')).toBeTruthy();
  });

  it('los valores iniciales llegan a los campos ocultos', async () => {
    const d = await render(ContactForm, {
      props: {
        successMessage: 'x',
        errorMessage: 'y',
        initialReason: 'propuestaComercial',
        initialOrigin: 'home',
        initialServiceSlug: 'software-a-medida'
      }
    });
    const valor = (n: string) => d.querySelector<HTMLInputElement>(`[name="${n}"]`)!.value;
    expect(valor('reason')).toBe('propuestaComercial');
    expect(valor('origin')).toBe('home');
    expect(valor('serviceSlug')).toBe('software-a-medida');
  });
});

describe('Paquetes.astro', () => {
  it('pinta cada paquete visible con el precio y el enlace de paquetes.ts', async () => {
    const doc = await render(Paquetes);
    const tarjetas = Array.from(doc.querySelectorAll<HTMLElement>('[data-paquete]'));
    const visibles = paquetesVisibles();
    expect(tarjetas.map((t) => t.dataset.paquete)).toEqual(visibles.map((p) => p.id));
    for (const p of visibles) {
      const t = doc.querySelector(`[data-paquete="${p.id}"]`)!;
      const cifra = t.querySelector('[data-paquete-cifra]')!.textContent!;
      expect(cifra.replace(/\s+/g, ' ').trim()).toBe(precioTexto(p).replace(/\s+/g, ' '));
      const a = t.querySelector<HTMLAnchorElement>('a[data-pick-via]')!;
      expect(a.getAttribute('href')).toBe(paqueteContactoHref(p));
      expect(a.textContent).toContain(p.nombre);
    }
  });

  it('respeta el nivel de encabezado pedido', async () => {
    const doc = await render(Paquetes, { props: { headingLevel: 'h2' } });
    if (paquetesVisibles().length === 0) return;
    expect(doc.querySelectorAll('[data-paquete] h2').length).toBe(paquetesVisibles().length);
  });
});

describe('Footer.astro', () => {
  it('enlaza las páginas legales y reabre el panel de cookies', async () => {
    const doc = await render(Footer);
    const hrefs = Array.from(doc.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    for (const ruta of ['/identidad/', '/privacidad/', '/cookies/', '/accesibilidad/']) {
      expect(
        hrefs.some((h) => h?.startsWith(ruta)),
        ruta
      ).toBe(true);
    }
    expect(doc.querySelector('[data-cc="show-preferencesModal"]')).toBeTruthy();
    expect(hrefs).toContain(site.social.telegram);
    expect(hrefs).toContain('/articulos/');
  });

  it('en /aprende el pie apunta al apex, sin pasar por el subdominio', async () => {
    const html = await container.renderToString(Footer, {
      request: new Request('https://alexendros.dev/aprende/')
    });
    const doc = parse(html);
    const hrefs = Array.from(doc.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://alexendros.dev/servicios/');
    expect(hrefs).toContain('https://alexendros.dev/articulos/');
    expect(hrefs).toContain('https://alexendros.dev/cookies/#preferencias');
    expect(hrefs.some((h) => h === '/servicios/')).toBe(false);
  });

  it('los enlaces externos abren de forma segura', async () => {
    const doc = await render(Footer);
    for (const a of Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'))) {
      expect(a.getAttribute('rel') ?? '', a.getAttribute('href') ?? '').toMatch(/noopener/);
    }
  });
});

describe('PageHead.astro', () => {
  it('un solo H1; con titleId es enfocable para el foco de error', async () => {
    const doc = await render(PageHead, {
      props: {
        title: 'Formulario de contacto',
        titleId: 'contact-page-heading',
        kicker: 'Contacto'
      }
    });
    const h1s = doc.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0]!.textContent!.trim()).toBe('Formulario de contacto');
    expect(h1s[0]!.id).toBe('contact-page-heading');
    expect(h1s[0]!.getAttribute('tabindex')).toBe('-1');
    expect(doc.querySelector('.eyebrow')!.textContent).toBe('Contacto');
  });

  it('sin titleId el H1 no es tabulable', async () => {
    const doc = await render(PageHead, { props: { title: 'Servicios', description: 'Texto' } });
    expect(doc.querySelector('h1')!.hasAttribute('tabindex')).toBe(false);
    expect(doc.body.textContent).toContain('Texto');
  });
});

describe('Layout.astro (cabecera SEO)', () => {
  async function head(props: Record<string, unknown>, path = '/servicios/') {
    return render(Layout, {
      props,
      request: new Request(`https://alexendros.dev${path}`)
    });
  }

  it('canonical y og:url absolutos sobre el dominio del sitio', async () => {
    const doc = await head({ title: 'Servicios · Alexendros', description: 'Desc' });
    const canonical = doc.querySelector('link[rel="canonical"]')!.getAttribute('href');
    expect(canonical).toBe(new URL('/servicios/', site.url).href);
    expect(doc.querySelector('meta[property="og:url"]')!.getAttribute('content')).toBe(canonical);
    expect(doc.title).toBe('Servicios · Alexendros');
    expect(doc.querySelector('meta[name="description"]')!.getAttribute('content')).toBe('Desc');
    expect(doc.documentElement.getAttribute('lang')).toBe('es');
  });

  it('respeta canonical explícito, robots e imagen OG', async () => {
    const doc = await head({ canonical: '/', robots: 'noindex', ogImage: '/og/x.png' });
    expect(doc.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(
      new URL('/', site.url).href
    );
    expect(doc.querySelector('meta[name="robots"]')!.getAttribute('content')).toBe('noindex');
    expect(doc.querySelector('meta[property="og:image"]')!.getAttribute('content')).toBe(
      new URL('/og/x.png', site.url).href
    );
  });

  it('sin robots no se emite la etiqueta (indexable por defecto)', async () => {
    const doc = await head({});
    expect(doc.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('knowsAbout no usa jerga SEO', async () => {
    const doc = await head({});
    const data = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]')!.textContent!
    ) as {
      '@graph': Array<{ '@type': string; knowsAbout?: string[] }>;
    };
    const service = data['@graph'].find((n) => n['@type'] === 'ProfessionalService');
    expect(service?.knowsAbout?.join(' ')).not.toMatch(/\bSEO\b/);
    expect(service?.knowsAbout).toContain('posicionamiento básico en buscadores');
  });

  it('el JSON-LD es válido e incluye la persona, el servicio y lo extra', async () => {
    const extra = { '@type': 'BreadcrumbList', itemListElement: [] };
    const doc = await head({ jsonLd: extra });
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts.length).toBe(1);
    const data = JSON.parse(scripts[0]!.textContent!) as { '@graph': Array<{ '@type': string }> };
    expect(data['@graph'].map((n) => n['@type'])).toEqual([
      'Person',
      'ProfessionalService',
      'BreadcrumbList'
    ]);
  });

  it('artículos publican su fecha; las páginas no', async () => {
    const art = await head({ ogType: 'article', publishedTime: '2026-12-01' });
    expect(
      art.querySelector('meta[property="article:published_time"]')!.getAttribute('content')
    ).toBe('2026-12-01');
    const page = await head({ publishedTime: '2026-12-01' });
    expect(page.querySelector('meta[property="article:published_time"]')).toBeNull();
  });

  it('theme-color sale de la paleta y hay un único <main id="main">', async () => {
    const doc = await head({});
    const colores = Array.from(doc.querySelectorAll('meta[name="theme-color"]')).map((m) =>
      m.getAttribute('content')
    );
    expect(colores).toHaveLength(2);
    for (const c of colores) expect(c).toBeTruthy();
    expect(doc.querySelectorAll('main#main').length).toBe(1);
  });
});
