import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { validateContactClient } from './contactClientValidate';
import { formatContactFieldErrors, parseContactBody } from './contactSchema';
import {
  CONTACT_EXTRA_SERVICE_OPTIONS,
  PUBLISHED_PROJECT_SLUGS,
  normalizeProjectSlug,
  normalizeServiceSlug
} from '../content/contactContext';
import { PUBLISHED_SERVICE_SLUGS } from '../content/services';
import { contactOrigins, contactViaIds, MESSAGE_MAX, NAME_MAX } from './contactModel';

const valid = {
  name: 'Alex Endros',
  channel: 'correo',
  email: 'alex@example.com',
  message: 'Quiero una web para mi negocio.',
  vias: ['web'],
  consent: true
};

function errorsOf(input: unknown) {
  const result = validateContactClient(input);
  return result.success ? [] : result.errors;
}

function fieldsOf(input: unknown) {
  return errorsOf(input).map((e) => e.field);
}

describe('validateContactClient: casos por campo', () => {
  it('acepta el mínimo válido y rellena los valores por defecto', () => {
    const result = validateContactClient(valid);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).toMatchObject({
      name: 'Alex Endros',
      entityType: 'particular',
      channel: 'correo',
      reason: 'informacionCliente',
      vias: ['web'],
      consent: true
    });
    expect(result.data.serviceSlug).toBeUndefined();
    expect(result.data.origin).toBeUndefined();
  });

  it('trata una entrada que no es objeto como formulario vacío', () => {
    for (const input of [null, undefined, 'texto', 42]) {
      expect(fieldsOf(input)).toEqual(['name', 'channel', 'email', 'message', 'vias', 'consent']);
    }
  });

  it('nombre: falta si es corto y formato si es largo', () => {
    expect(errorsOf({ ...valid, name: ' a ' })).toEqual([
      { field: 'name', label: 'Nombre completo', cause: 'falta contenido' }
    ]);
    expect(errorsOf({ ...valid, name: 'x'.repeat(NAME_MAX + 1) })[0]?.cause).toBe(
      'formato no válido'
    );
  });

  it('canal desconocido es error de formato', () => {
    expect(fieldsOf({ ...valid, channel: 'fax' })).toEqual(['channel']);
  });

  it('email: obligatorio con canal correo y con formato válido', () => {
    expect(errorsOf({ ...valid, email: '  ' })).toEqual([
      { field: 'email', label: 'Correo electrónico', cause: 'falta contenido' }
    ]);
    expect(errorsOf({ ...valid, email: 'sin-arroba' })[0]?.cause).toBe('formato no válido');
    expect(fieldsOf({ ...valid, email: `${'a'.repeat(250)}@x.es` })).toEqual(['email']);
    // Dominio de primer nivel de una letra: Zod lo rechaza, así que el navegador también.
    expect(fieldsOf({ ...valid, email: 'a@a.a' })).toEqual(['email']);
    expect(parseContactBody({ ...valid, email: 'a@a.a' }).success).toBe(false);
  });

  it('mensaje: mínimo y máximo', () => {
    expect(errorsOf({ ...valid, message: 'corto' })[0]?.cause).toBe('falta contenido');
    expect(errorsOf({ ...valid, message: 'm'.repeat(MESSAGE_MAX + 1) })[0]?.cause).toBe(
      'formato no válido'
    );
  });

  it('vías: acepta cadena suelta, alias heredado, quita duplicados y desconocidas', () => {
    const result = validateContactClient({
      ...valid,
      vias: ['web', 'web', 'desconocida', 7, 'automatizacion']
    });
    expect(result.success && result.data.vias).toEqual(['web', 'asistente']);
    const single = validateContactClient({ ...valid, vias: 'tienda' });
    expect(single.success && single.data.vias).toEqual(['tienda']);
    expect(errorsOf({ ...valid, vias: ['nada'] })).toEqual([
      { field: 'vias', label: 'Vías', cause: 'marcar al menos una opción' }
    ]);
  });

  it('«otra» exige detalle con longitud válida', () => {
    expect(errorsOf({ ...valid, vias: ['otra'] })[0]?.cause).toBe(
      'falta describir la otra necesidad'
    );
    expect(errorsOf({ ...valid, vias: ['otra'], otraDetalle: 'ab' })[0]?.cause).toBe(
      'formato no válido'
    );
    expect(
      validateContactClient({ ...valid, vias: ['otra'], otraDetalle: 'Una app' }).success
    ).toBe(true);
  });

  it('teléfono y sitio inválidos dan su mensaje propio', () => {
    expect(errorsOf({ ...valid, phone: 'llámame' })[0]?.cause).toBe('el teléfono no parece válido');
    expect(errorsOf({ ...valid, sitio: 'no es un sitio' })[0]?.cause).toBe(
      'el sitio no parece válido'
    );
    for (const sitio of ['ejemplo.es', 'https://www.ejemplo.es/tienda', 'http://a.b.c']) {
      expect(validateContactClient({ ...valid, sitio }).success).toBe(true);
    }
  });

  it('consentimiento: true o "on"; cualquier otro valor falla', () => {
    expect(validateContactClient({ ...valid, consent: 'on' }).success).toBe(true);
    for (const consent of [false, 'true', undefined, 1]) {
      expect(fieldsOf({ ...valid, consent })).toEqual(['consent']);
    }
  });

  it('solo da un error por campo', () => {
    const fields = fieldsOf({ ...valid, vias: ['otra'], otraDetalle: '' });
    expect(fields.filter((f) => f === 'otraDetalle')).toHaveLength(1);
  });

  it('normaliza tipo de entidad, motivo, origen, módulos y eventId', () => {
    const result = validateContactClient({
      ...valid,
      entityType: 'empresa',
      reason: 'propuestaComercial',
      origin: 'home',
      eventId: 'evt-12345678',
      honeypot: '  '
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.entityType).toBe('empresa');
    expect(result.data.reason).toBe('propuestaComercial');
    expect(result.data.origin).toBe('home');
    expect(result.data.eventId).toBe('evt-12345678');
    expect(result.data.honeypot).toBeUndefined();
    const raro = validateContactClient({
      ...valid,
      entityType: 'secta',
      reason: 'x',
      origin: 'x',
      eventId: 'corto'
    });
    expect(raro.success && [raro.data.entityType, raro.data.reason, raro.data.origin]).toEqual([
      'particular',
      'informacionCliente',
      undefined
    ]);
    expect(raro.success && raro.data.eventId).toBeUndefined();
  });
});

describe('validateContactClient: listas de slugs alineadas con el catálogo', () => {
  const serviceSlugs = [
    ...PUBLISHED_SERVICE_SLUGS,
    ...CONTACT_EXTRA_SERVICE_OPTIONS.map((o) => o.slug)
  ];

  it('acepta exactamente los slugs que acepta el servidor', () => {
    const candidatos = [
      ...serviceSlugs,
      ...PUBLISHED_PROJECT_SLUGS,
      'portal-inicio',
      'inexistente',
      ''
    ];
    for (const slug of candidatos) {
      const cliente = validateContactClient({ ...valid, serviceSlug: slug, projectSlug: slug });
      expect(cliente.success).toBe(true);
      if (!cliente.success) continue;
      expect(cliente.data.serviceSlug, `servicio ${slug}`).toBe(normalizeServiceSlug(slug));
      expect(cliente.data.projectSlug, `proyecto ${slug}`).toBe(normalizeProjectSlug(slug));
    }
  });
});

/** Valores «de formulario»: sin caracteres de control, que el servidor rechaza aparte. */
const textoVisible = (max: number) =>
  fc.string({ maxLength: max, unit: fc.constantFrom('a', 'Z', 'ñ', ' ', '.', '@', '-', '1', '/') });

const formulario = fc.record(
  {
    name: fc.oneof(textoVisible(110), fc.constant('Ana Pérez')),
    channel: fc.constantFrom('correo', '', 'otro'),
    email: fc.oneof(
      fc.constant('ana@example.com'),
      fc.constant(''),
      fc.constant('ana@'),
      textoVisible(20),
      fc.emailAddress()
    ),
    reason: fc.constantFrom('propuestaComercial', 'informacionCliente', 'otro', ''),
    message: fc.oneof(textoVisible(40), fc.constant('Necesito una tienda online.')),
    vias: fc.array(fc.constantFrom(...contactViaIds, 'automatizacion', 'nada'), { maxLength: 3 }),
    otraDetalle: fc.oneof(fc.constant(''), fc.constant('ab'), fc.constant('Una app interna')),
    phone: fc.oneof(fc.constant(''), fc.constant('+34 600 000 000'), fc.constant('abc')),
    sitio: fc.oneof(fc.constant(''), fc.constant('ejemplo.es'), fc.constant('no valido')),
    origin: fc.constantFrom(...contactOrigins, 'otro'),
    consent: fc.constantFrom(true, 'on', false)
  },
  { requiredKeys: ['name', 'message', 'vias', 'consent'] }
);

describe('paridad cliente ↔ servidor (fast-check)', () => {
  it('el navegador acepta si y solo si el servidor acepta, y marca al menos los campos del servidor', () => {
    fc.assert(
      fc.property(formulario, (input) => {
        const cliente = validateContactClient(input);
        // El servidor recibe el consentimiento ya convertido, como hace contactForm.ts.
        const servidor = parseContactBody({
          ...input,
          consent: input.consent === 'on' ? true : input.consent
        });
        expect(cliente.success).toBe(servidor.success);
        if (!cliente.success && !servidor.success) {
          // Zod omite las reglas cruzadas (email con canal correo, «otra») si ya hay errores
          // de base; el navegador las muestra todas a la vez. Por eso el cliente es superconjunto.
          const delCliente = cliente.errors.map((e) => e.field);
          for (const e of formatContactFieldErrors(servidor.error)) {
            expect(delCliente).toContain(e.field);
          }
        }
      }),
      { numRuns: 400 }
    );
  });
});
