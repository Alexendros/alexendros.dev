import { describe, expect, it } from 'vitest';
import { homeFaq } from '../content/home';
import { site } from '../content/site';
import {
  FORBIDDEN_PRICING_KEYS,
  assertNoPricingFields,
  articleJsonLd,
  faqPageJsonLd,
  serviceListJsonLd
} from './structuredData';

/** Todas las claves de un nodo, incluidas las anidadas. */
function collectKeys(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const child of value) collectKeys(child, keys);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      keys.push(key);
      collectKeys(child, keys);
    }
  }
  return keys;
}

const catalogoUrl = new URL('/servicios/', site.url).href;
const fichaUrl = new URL('/servicios/software-a-medida/', site.url).href;

const entries = [
  { name: 'Revisar lo que ya existe', description: 'Diagnóstico por escrito.', url: catalogoUrl },
  { name: 'Crear una web o una tienda', description: 'Sitio publicado.', url: catalogoUrl },
  {
    name: 'Sumar un programador al equipo',
    description: 'Colaboración por fases.',
    url: fichaUrl
  }
] as const;

describe('faqPageJsonLd', () => {
  it('emite FAQPage con una Question por pregunta y respuestas no vacías', () => {
    const node = faqPageJsonLd(homeFaq);

    expect(node['@type']).toBe('FAQPage');
    const questions = node.mainEntity as Array<Record<string, unknown>>;
    expect(questions).toHaveLength(7);
    expect(questions.map((question) => question.name)).toEqual(homeFaq.map((item) => item.q));

    for (const question of questions) {
      expect(question['@type']).toBe('Question');
      const answer = question.acceptedAnswer as Record<string, unknown>;
      expect(answer['@type']).toBe('Answer');
      expect((answer.text as string).trim().length).toBeGreaterThan(0);
    }
  });

  it('rechaza una FAQ vacía', () => {
    expect(() => faqPageJsonLd([])).toThrow(/al menos una pregunta/);
  });
});

describe('serviceListJsonLd', () => {
  it('emite un Service por vía con provider al ProfessionalService del Layout', () => {
    const nodes = serviceListJsonLd(entries);

    expect(nodes).toHaveLength(3);
    for (const [index, node] of nodes.entries()) {
      const entry = entries[index];
      expect(node['@type']).toBe('Service');
      expect(node.name).toBe(entry.name);
      expect(node.serviceType).toBe(entry.name);
      expect(node.description).toBe(entry.description);
      expect(node.url).toBe(entry.url);
      // URL absoluta del apex.
      expect(new URL(node.url as string).origin).toBe(new URL(site.url).origin);
      expect(node.provider).toEqual({
        '@type': 'ProfessionalService',
        '@id': `${site.url}/#alexendros`
      });
      expect(node.areaServed).toEqual({ '@type': 'City', name: 'Valencia' });
    }
  });

  it('rechaza URLs no absolutas', () => {
    expect(() =>
      serviceListJsonLd([{ name: 'Revisión', description: 'Diagnóstico.', url: '/servicios/' }])
    ).toThrow(/URL absoluta/);
  });
});

describe('articleJsonLd', () => {
  const article = {
    title: 'Qué debe incluir un presupuesto de web',
    description: 'Alcance, plazos y pago.',
    published: '2026-10-18',
    slug: 'presupuesto-web'
  };

  it('emite Article con fecha, autor y URL canónica, sin precios', () => {
    const node = articleJsonLd(article);
    expect(node['@type']).toBe('Article');
    expect(node.headline).toBe(article.title);
    expect(node.datePublished).toBe('2026-10-18');
    expect(node.url).toBe(new URL('/articulos/presupuesto-web/', site.url).href);
    expect(node.author).toEqual({ '@id': `${site.url}/#persona` });
    expect(collectKeys(node)).not.toContain('offers');
    expect(collectKeys(node)).not.toContain('price');
    expect(JSON.stringify(node)).not.toMatch(/streetAddress|Pobla de Farnals/);
  });

  it('rechaza una fecha que no es ISO', () => {
    expect(() => articleJsonLd({ ...article, published: '18/10/2026' })).toThrow(/YYYY-MM-DD/);
  });
});

describe('guardián de precios (decisión 0025)', () => {
  it('los nodos generados no contienen offers, price ni priceSpecification', () => {
    const keys = collectKeys([faqPageJsonLd(homeFaq), ...serviceListJsonLd(entries)]);
    for (const forbidden of FORBIDDEN_PRICING_KEYS) {
      expect(keys).not.toContain(forbidden);
    }
  });

  it('lanza si se cuela un offers, aunque esté anidado', () => {
    expect(() => assertNoPricingFields({ '@type': 'Service', offers: [] })).toThrow(/offers/);
    expect(() =>
      assertNoPricingFields({ mainEntity: [{ '@type': 'Question', price: '0' }] })
    ).toThrow(/price/);
    expect(() => assertNoPricingFields([{ priceSpecification: {} }])).toThrow(/priceSpecification/);
  });
});
