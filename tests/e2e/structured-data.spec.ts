import { test, expect, type Page } from '@playwright/test';

/**
 * Contrato de datos estructurados (JSON-LD): la portada declara su FAQ, el
 * índice de servicios declara las tres vías y ninguna página publica precios
 * (decisión 0025).
 */

type JsonLdNode = Record<string, unknown>;

const FORBIDDEN_PRICING_KEYS = ['offers', 'price', 'priceSpecification'] as const;

const PRICING_ROUTES = ['/', '/servicios/', '/servicios/software-a-medida/'] as const;

/** Aplana el `@graph` del Layout en la lista de nodos del documento. */
function flatten(value: unknown): JsonLdNode[] {
  if (Array.isArray(value)) return value.flatMap((child) => flatten(child));
  if (typeof value !== 'object' || value === null) return [];

  const node = value as JsonLdNode;
  const graph = node['@graph'];
  if (Array.isArray(graph)) return graph.flatMap((child) => flatten(child));
  return [node];
}

/** Navega a la ruta, exige un 200 y devuelve todos los nodos JSON-LD. */
async function jsonLdNodes(page: Page, path: string): Promise<JsonLdNode[]> {
  const response = await page.goto(path);
  expect(response?.status(), `${path} debe responder 200`).toBe(200);

  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks.length, `${path} debe declarar JSON-LD`).toBeGreaterThan(0);

  const nodes: JsonLdNode[] = [];
  for (const block of blocks) {
    const parsed: unknown = JSON.parse(block);
    nodes.push(...flatten(parsed));
  }
  return nodes;
}

function typesOf(node: JsonLdNode): string[] {
  const value = node['@type'];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  return typeof value === 'string' ? [value] : [];
}

function textField(node: JsonLdNode, field: string): string {
  const value = node[field];
  expect(typeof value, `${field} debe ser texto`).toBe('string');
  return value as string;
}

/** Rutas de todas las claves de precio encontradas, anidadas incluidas. */
function pricingKeysIn(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((child, index) => pricingKeysIn(child, `${path}[${index}]`));
  }
  if (typeof value !== 'object' || value === null) return [];

  const hits: string[] = [];
  for (const [key, child] of Object.entries(value)) {
    const childPath = path ? `${path}.${key}` : key;
    if ((FORBIDDEN_PRICING_KEYS as readonly string[]).includes(key)) hits.push(childPath);
    hits.push(...pricingKeysIn(child, childPath));
  }
  return hits;
}

test('SD-01: la portada declara FAQPage con las cinco preguntas', async ({ page }) => {
  const nodes = await jsonLdNodes(page, '/');

  const faqNodes = nodes.filter((node) => typesOf(node).includes('FAQPage'));
  expect(faqNodes, 'la portada debe declarar un único FAQPage').toHaveLength(1);

  const faqNode = faqNodes[0];
  const questions = (faqNode?.mainEntity ?? []) as Array<Record<string, unknown>>;
  expect(questions, 'FAQPage debe llevar las cinco preguntas').toHaveLength(5);

  for (const question of questions) {
    expect(question['@type']).toBe('Question');
    expect(textField(question, 'name').trim().length).toBeGreaterThan(0);

    const answer = question.acceptedAnswer as Record<string, unknown>;
    expect(answer['@type']).toBe('Answer');
    expect(textField(answer, 'text').trim().length).toBeGreaterThan(0);
  }
});

test('SD-02: /servicios/ declara las tres vías como Service', async ({ page }) => {
  const nodes = await jsonLdNodes(page, '/servicios/');

  const services = nodes.filter((node) => typesOf(node).includes('Service'));
  expect(services, 'el índice debe declarar las tres vías').toHaveLength(3);

  for (const service of services) {
    expect(textField(service, 'name').trim().length).toBeGreaterThan(0);
    expect(textField(service, 'url')).toMatch(/^https:\/\/alexendros\.dev\//);
    expect(service.provider).toMatchObject({ '@id': 'https://alexendros.dev/#alexendros' });
  }
});

test('SD-03: la ficha de colaboración conserva su Service', async ({ page }) => {
  const path = '/servicios/software-a-medida/';
  const nodes = await jsonLdNodes(page, path);

  const services = nodes.filter((node) => typesOf(node).includes('Service'));
  expect(services.length, `${path} debe declarar su Service`).toBeGreaterThanOrEqual(1);

  const urls = services.map((service) => textField(service, 'url'));
  expect(urls).toContain(`https://alexendros.dev${path}`);
});

test('SD-04: ninguna ruta publica offers, price ni priceSpecification', async ({ page }) => {
  for (const path of PRICING_ROUTES) {
    const nodes = await jsonLdNodes(page, path);
    const hits = nodes.flatMap((node) => pricingKeysIn(node));
    expect(hits, `${path} no debe publicar precios en JSON-LD`).toEqual([]);
  }
});
