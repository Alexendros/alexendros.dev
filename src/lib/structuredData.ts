/**
 * Datos estructurados (JSON-LD) compartidos entre plantillas.
 *
 * Cada generador devuelve nodos para el `@graph` de `Layout.astro`: el
 * contexto y los nodos base (Person, ProfessionalService) los aporta el Layout.
 * Los generadores validan en carga el nodo que construyen y lanzan un error si
 * aparece cualquier clave de precio (decisión 0025).
 */
import { site } from '../content/site';

/** Claves de precio que nunca pueden publicarse en datos estructurados. */
export const FORBIDDEN_PRICING_KEYS = ['offers', 'price', 'priceSpecification'] as const;

const FORBIDDEN_PRICING_KEY_SET: ReadonlySet<string> = new Set(FORBIDDEN_PRICING_KEYS);

export type FaqEntry = {
  /** Pregunta tal y como se muestra en la portada. */
  q: string;
  /** Respuesta tal y como se muestra en la portada. */
  a: string;
};

export type ServiceListEntry = {
  /** Nombre comercial de la vía (nombre canónico de la oferta). */
  name: string;
  /** Descripción pública, la misma que ya se muestra en el catálogo. */
  description: string;
  /** URL absoluta de destino de la vía. */
  url: string;
};

export type ArticleJsonLdInput = {
  title: string;
  description: string;
  published: string;
  slug: string;
};

function requireText(value: string, field: string): string {
  const text = value.trim();
  if (text.length === 0) {
    throw new Error(`structuredData: ${field} no puede estar vacío`);
  }
  return text;
}

function requireAbsoluteUrl(value: string, field: string): string {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`structuredData: ${field} no es una URL absoluta: ${value}`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`structuredData: ${field} debe usar http o https: ${value}`);
  }
  return value;
}

/**
 * Recorre un nodo generado y lanza un error si encuentra una clave de precio,
 * esté donde esté anidada. Es el guardián de la decisión 0025 dentro del JSON-LD.
 */
export function assertNoPricingFields(value: unknown, path = 'jsonLd'): void {
  if (Array.isArray(value)) {
    value.forEach((child, index) => assertNoPricingFields(child, `${path}[${index}]`));
    return;
  }
  if (typeof value !== 'object' || value === null) return;

  for (const [key, child] of Object.entries(value)) {
    if (FORBIDDEN_PRICING_KEY_SET.has(key)) {
      throw new Error(
        `structuredData: clave prohibida «${key}» en ${path}.${key} (decisión 0025: sin precios públicos)`
      );
    }
    assertNoPricingFields(child, `${path}.${key}`);
  }
}

/** Nodo `FAQPage` con una `Question` por pregunta visible. */
export function faqPageJsonLd(items: readonly FaqEntry[]): Record<string, unknown> {
  if (items.length === 0) {
    throw new Error('structuredData: FAQPage necesita al menos una pregunta');
  }

  const node = {
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: requireText(q, 'Question.name'),
      acceptedAnswer: {
        '@type': 'Answer',
        text: requireText(a, 'Answer.text')
      }
    }))
  };

  assertNoPricingFields(node, 'FAQPage');
  return node;
}

/**
 * Un nodo `Service` por vía del catálogo. El proveedor apunta al
 * ProfessionalService que ya emite el Layout mediante `@id`.
 */
export function serviceListJsonLd(entries: readonly ServiceListEntry[]): Record<string, unknown>[] {
  if (entries.length === 0) {
    throw new Error('structuredData: la lista de servicios necesita al menos una vía');
  }

  const nodes = entries.map((entry) => ({
    '@type': 'Service',
    name: requireText(entry.name, 'Service.name'),
    description: requireText(entry.description, 'Service.description'),
    url: requireAbsoluteUrl(entry.url, 'Service.url'),
    serviceType: requireText(entry.name, 'Service.serviceType'),
    provider: {
      '@type': 'ProfessionalService',
      '@id': `${site.url}/#alexendros`
    },
    areaServed: { '@type': 'City', name: 'Valencia' }
  }));

  assertNoPricingFields(nodes, 'serviceList');
  return nodes;
}

/** Nodo `Article` de una ficha `/articulos/[slug]/`, sin precios ni calle. */
export function articleJsonLd(article: ArticleJsonLdInput): Record<string, unknown> {
  const published = requireText(article.published, 'Article.datePublished');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(published)) {
    throw new Error(`structuredData: Article.datePublished no es YYYY-MM-DD: ${published}`);
  }
  const url = requireAbsoluteUrl(
    new URL(`/articulos/${article.slug}/`, site.url).href,
    'Article.url'
  );
  const node = {
    '@type': 'Article',
    headline: requireText(article.title, 'Article.headline'),
    description: requireText(article.description, 'Article.description'),
    datePublished: published,
    inLanguage: 'es',
    url,
    mainEntityOfPage: url,
    author: { '@id': `${site.url}/#persona` },
    publisher: { '@id': `${site.url}/#alexendros` }
  };
  assertNoPricingFields(node, 'Article');
  return node;
}
