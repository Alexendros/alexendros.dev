import { describe, expect, it } from 'vitest';
import { extractInternalLinks, validateLinks } from './markdown-links.mjs';

const ORIGIN = 'https://alexendros.dev';

describe('extractInternalLinks', () => {
  it('extrae enlaces absolutos al origen con y sin ancla', () => {
    const markdown = [
      '[Servicios](https://alexendros.dev/servicios/)',
      '[Portal](https://alexendros.dev/servicios/#portal-heading)',
      '[Contacto](https://alexendros.dev/contacto)'
    ].join('\n');

    expect(extractInternalLinks(markdown)).toEqual([
      { href: 'https://alexendros.dev/servicios/', path: '/servicios', hash: '' },
      {
        href: 'https://alexendros.dev/servicios/#portal-heading',
        path: '/servicios',
        hash: 'portal-heading'
      },
      { href: 'https://alexendros.dev/contacto', path: '/contacto', hash: '' }
    ]);
  });

  it('acepta enlaces entre ángulos, sueltos y definiciones de referencia', () => {
    const markdown = [
      '[Entre ángulos](<https://alexendros.dev/referencias/>)',
      'Suelto: https://alexendros.dev/metodologia/#entrega',
      '[def]: https://alexendros.dev/contacto/'
    ].join('\n');

    expect(extractInternalLinks(markdown)).toEqual([
      { href: 'https://alexendros.dev/referencias/', path: '/referencias', hash: '' },
      {
        href: 'https://alexendros.dev/metodologia/#entrega',
        path: '/metodologia',
        hash: 'entrega'
      },
      { href: 'https://alexendros.dev/contacto/', path: '/contacto', hash: '' }
    ]);
  });

  it('ignora relativos, mailto, tel, otros dominios, imágenes y bloques de código', () => {
    const markdown = [
      '[Relativo](/servicios/)',
      '[Correo](mailto:operaciones@alexendros.dev)',
      '[Teléfono](tel:+34123456789)',
      '[Externo](https://example.com/servicios/)',
      '![Imagen](https://alexendros.dev/servicios/og.png)',
      '```md',
      '[Ejemplo](https://alexendros.dev/servicios/#portal-heading)',
      '```',
      '`https://alexendros.dev/metodologia/`'
    ].join('\n');

    expect(extractInternalLinks(markdown)).toEqual([]);
  });

  it('normaliza la barra final y el hash vacío', () => {
    const markdown = [
      '[Raíz](https://alexendros.dev/)',
      '[Ancla vacía](https://alexendros.dev/servicios/#)'
    ].join('\n');

    expect(extractInternalLinks(markdown)).toEqual([
      { href: 'https://alexendros.dev/', path: '/', hash: '' },
      { href: 'https://alexendros.dev/servicios/#', path: '/servicios', hash: '' }
    ]);
  });
});

describe('regresión #236', () => {
  it('extrae el ancla rota de /servicios y la marca contra un mapa sin ese id', () => {
    const markdown = 'Ver [portal](https://alexendros.dev/servicios/#portal-heading).';
    const links = extractInternalLinks(markdown, ORIGIN);

    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({ path: '/servicios', hash: 'portal-heading' });

    const ids = new Map([['/servicios', new Set(['servicios-heading'])]]);
    expect(validateLinks(links, ids)).toEqual([
      {
        href: 'https://alexendros.dev/servicios/#portal-heading',
        path: '/servicios',
        hash: 'portal-heading',
        reason: 'ancla'
      }
    ]);
  });

  it('marca una ruta inexistente contra el mapa del build', () => {
    const links = extractInternalLinks('[Inexistente](https://alexendros.dev/no-existe/)', ORIGIN);
    const ids = new Map([['/', new Set(['inicio'])]]);

    expect(validateLinks(links, ids)).toEqual([
      { href: 'https://alexendros.dev/no-existe/', path: '/no-existe', hash: '', reason: 'ruta' }
    ]);
  });
});
