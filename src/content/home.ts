/** Textos de portada y del selector de necesidades. */
import { commitments } from './commitments';

export const homeHero = {
  title: 'Páginas web y tiendas para negocios locales, publicadas en 7 a 14 días.',
  lead: 'Precio de partida publicado, propuesta por escrito en un día laborable y un año de mantenimiento incluido. Desde Valencia y en remoto.',
  primaryCta: {
    label: 'Solicitar propuesta',
    href: '/contacto/?origen=home&motivo=propuestaComercial'
  },
  secondaryCta: { label: 'Ver precios', href: '#servicios' }
} as const;

/**
 * Franja de confianza bajo el hero. Solo hechos comprobables en el propio sitio:
 * sin testimonios, valoraciones ni cifras de clientes que no existan.
 */
export const homeTrust = {
  label: 'Garantías',
  items: [
    { id: 'proyectos', text: 'proyectos publicados con su ficha', href: '/referencias/' },
    { id: 'respuesta', text: `Propuesta por escrito en ${commitments.responseTime}` },
    { id: 'mantenimiento', text: '1 año de mantenimiento incluido en cada paquete' },
    {
      id: 'codigo',
      text: 'Código de este sitio abierto en GitHub',
      href: 'https://github.com/Alexendros/alexendros.dev'
    }
  ]
} as const;

/** Problema y resultado: lo que suele frenar a un negocio y cómo se resuelve. */
export const homeProblema = {
  eyebrow: 'punto de partida',
  title: 'Lo que suele frenar a un negocio en internet',
  items: [
    {
      id: 'encontrar',
      problema: 'Los clientes no encuentran el negocio o no saben cómo contactar.',
      resultado:
        'Web adaptada al móvil y preparada para buscadores, con el contacto visible en cada página.'
    },
    {
      id: 'precio',
      problema: 'Pedir presupuesto lleva semanas y nadie dice cuánto cuesta.',
      resultado: `Precio de partida publicado y propuesta por escrito en ${commitments.responseTime}.`
    },
    {
      id: 'mantener',
      problema: 'Una web que nadie sabe actualizar y que se queda vieja.',
      resultado: 'Entrega documentada y un año de mantenimiento incluido en cada paquete.'
    }
  ]
} as const;

export const homeVias = [
  {
    id: 'revisar',
    href: '/contacto/?motivo=propuestaComercial&origen=home&via=revisar',
    badge: 'Revisión',
    title: 'Revisar lo que ya existe',
    short:
      'Informe claro sobre la web actual, con los problemas ordenados por impacto y plan de mejoras.',
    tags: ['Posicionamiento en buscadores', 'Cumplimiento normativo', 'Ciberseguridad'],
    delivery: 'Entrega: informe por escrito',
    formLabel: 'Revisar lo que ya existe',
    formHint: 'Informe sobre la web actual'
  },
  {
    id: 'crear',
    href: '/contacto/?motivo=propuestaComercial&origen=home&via=crear',
    badge: 'Construcción',
    title: 'Crear una web o una tienda',
    short:
      'Páginas profesionales y tiendas con catálogo y pagos, diseñadas para entenderse a la primera.',
    tags: ['Sitio web', 'Catálogo y pagos', 'Mensajería', 'Panel de contenidos'],
    delivery: 'Entrega: sitio publicado y documentado',
    formLabel: 'Crear una web o una tienda',
    formHint: 'Sitio nuevo, con catálogo y pagos si hace falta'
  },
  {
    id: 'colaborar',
    href: '/servicios/software-a-medida/',
    badge: 'Colaboración',
    title: 'Sumar un programador al equipo',
    short: 'Trabajo por fases en herramientas internas, automatismos o integraciones ya en marcha.',
    tags: ['Diseño y desarrollo', 'Por fases', 'Integración en equipos'],
    delivery: 'Entrega: código y documentación',
    formLabel: 'Sumar un programador al equipo',
    formHint: 'Colaboración por fases'
  }
] as const;

export const homeServiciosIntro = {
  eyebrow: '// 01',
  title: 'Tres maneras de empezar un encargo',
  lead: 'La situación actual decide por dónde empezar. El detalle de cada vía está en el catálogo de servicios.'
} as const;

export const homeReferenciasIntro = {
  eyebrow: '// 02',
  title: 'Proyectos realizados'
} as const;

export const homeFaq = [
  {
    q: '¿Cuándo llega la propuesta?',
    a: `En ${commitments.responseTime} desde la solicitud, con alcance, plazo y condiciones por escrito.`
  },
  {
    q: '¿Hace falta tener ya una web para empezar?',
    a: 'No. Para una web nueva bastan una idea y algunas referencias; para una revisión, el sitio actual.'
  },
  {
    q: '¿Qué ocurre tras enviar la solicitud?',
    a: `Llega una confirmación por correo y, en ${commitments.responseTime}, la propuesta con alcance, plazo y condiciones.`
  },
  {
    q: '¿Qué pasa si el alcance cambia a mitad del proyecto?',
    a: 'Cualquier cambio se acuerda por escrito antes de continuar, para que plazo y condiciones sigan siendo claros.'
  },
  {
    q: '¿Qué incluye la entrega?',
    a: 'El trabajo publicado, su documentación y una explicación de cómo mantenerlo.'
  },
  {
    q: '¿Por qué el precio de los paquetes es de partida?',
    a: 'El importe final depende del contenido y de las funciones que hagan falta. Se fija por escrito en la propuesta, antes de empezar, y no cambia sin acuerdo.'
  },
  {
    q: '¿Los precios incluyen impuestos?',
    a: 'No. Los importes publicados no incluyen el IVA; la propuesta indica el total con impuestos.'
  }
] as const;

export const homeContactoIntro = {
  eyebrow: '// 04',
  title: 'Contacto',
  lead: 'Se indica por dónde empezar y qué necesita el proyecto. La propuesta, con precio, plazo y alcance, llega por escrito en un día laborable.',
  badges: ['Valencia', 'Remoto', 'Propuesta por escrito']
} as const;
