import { describe, expect, it } from 'vitest';
import { catalogoCtaSchema } from './catalogo';
import { homeVias } from './home';
import { contactViaIds, resolveViaId } from '../lib/contactModel';
import { serviceProducts } from './services';

describe('vías de portada con destino accionable', () => {
  it('cada vía declara un href interno válido', () => {
    for (const via of homeVias) {
      expect(typeof via.href, `${via.id}: falta href`).toBe('string');
      expect(
        catalogoCtaSchema.safeParse({ label: via.title, href: via.href }).success,
        `${via.id}: href fuera del contrato de CTA`
      ).toBe(true);
      expect(via.href.startsWith('/'), `${via.id}: href relativo`).toBe(true);
      expect(via.href.startsWith('//'), `${via.id}: protocolo relativo`).toBe(false);
      expect(via.href.includes('\\'), `${via.id}: barra invertida`).toBe(false);
      expect(/[\u0000-\u001f]/.test(via.href), `${via.id}: carácter de control`).toBe(false);
    }
  });

  it('los enlaces a /contacto/ llevan una vía reconocida', () => {
    const contactos = homeVias.filter((via) => via.href.startsWith('/contacto/'));
    expect(contactos.length).toBeGreaterThan(0);
    for (const via of contactos) {
      const url = new URL(via.href, 'https://alexendros.dev');
      expect(url.pathname).toBe('/contacto/');
      expect(url.searchParams.get('motivo')).toBe('propuestaComercial');
      expect(url.searchParams.get('origen')).toBe('home');
      const viaParam = url.searchParams.get('via');
      expect(viaParam, `${via.id}: falta el parámetro via`).not.toBeNull();
      expect(contactViaIds as readonly string[]).toContain(viaParam);
      expect(resolveViaId(viaParam ?? '')).toBe(viaParam);
    }
  });

  it('la vía de colaboración apunta a una ficha publicada', () => {
    const colaborar = homeVias.find((via) => via.id === 'colaborar');
    expect(colaborar).toBeDefined();
    const hrefs = serviceProducts.map((product) => product.href);
    expect(hrefs).toContain(colaborar?.href);
  });
});
