/**
 * Registro único de encargados y orígenes de terceros activos.
 * Privacidad, cookies, banner y CSP se alimentan de aquí.
 */
import { CONTACT_RATE_LIMIT_PER_MINUTE } from '../lib/contactLimits';

export type ProcessorKind = 'hosting' | 'mail' | 'abuse-control' | 'analytics';

export type Processor = {
  id: string;
  name: string;
  kind: ProcessorKind;
  /** Texto para la lista de encargados en /privacidad. */
  privacySummary: string;
  /** Si exige consentimiento de analítica antes de cargar scripts. */
  requiresAnalyticsConsent: boolean;
  /**
   * Orígenes que la CSP candidata (Report-Only) retira para observar si sobran.
   * Sin la marca, la candidata los conserva y no genera informes por ellos.
   */
  cspCandidateRemoval?: boolean;
  /** Orígenes CSP (sin comillas). */
  scriptSrc?: readonly string[];
  connectSrc?: readonly string[];
  imgSrc?: readonly string[];
};

/** Destino del build (vite.define en astro.config.mjs); fuera de Vite, Vercel. */
export function hostingTarget(): 'vercel' | 'amplify' {
  return typeof __DEPLOY_TARGET__ !== 'undefined' && __DEPLOY_TARGET__ === 'amplify'
    ? 'amplify'
    : 'vercel';
}

const HOSTING: Record<'vercel' | 'amplify', Processor> = {
  vercel: {
    id: 'vercel-hosting',
    name: 'Vercel',
    kind: 'hosting',
    privacySummary:
      'Aloja el sitio estático y las funciones serverless del formulario (Estados Unidos / red global).',
    requiresAnalyticsConsent: false
  },
  amplify: {
    id: 'aws-amplify',
    name: 'Amazon Web Services (AWS Amplify)',
    kind: 'hosting',
    privacySummary: `Aloja el sitio y la función del formulario en una región de la UE y lo sirve desde su red de distribución global (Amazon Web Services EMEA SARL, Luxemburgo). En la misma región limita el número de envíos para evitar abusos (${CONTACT_RATE_LIMIT_PER_MINUTE} por minuto, con la IP cifrada con SHA-256) y guarda una huella del envío durante 10 minutos para no procesarlo dos veces. No guarda el contenido del mensaje.`,
    requiresAnalyticsConsent: false
  }
};

/** Control de abusos del formulario en Vercel; en Amplify lo hace la base del backend (decisión 0052). */
const UPSTASH: Processor = {
  id: 'upstash',
  name: 'Upstash',
  kind: 'abuse-control',
  privacySummary: `Limita el número de envíos para evitar abusos (${CONTACT_RATE_LIMIT_PER_MINUTE} por minuto) y guarda una huella calculada con SHA-256 del envío durante 10 minutos para no procesarlo dos veces. Datos en Frankfurt (UE). No guarda el contenido del mensaje.`,
  requiresAnalyticsConsent: false
};

export const PROCESSORS: readonly Processor[] = [
  HOSTING[hostingTarget()],
  {
    id: 'proton',
    name: 'Proton Mail',
    kind: 'mail',
    privacySummary:
      'Recibe el correo del formulario en operaciones@alexendros.dev (Suiza). No se usa como CRM.',
    requiresAnalyticsConsent: false
  },
  ...(hostingTarget() === 'vercel' ? [UPSTASH] : []),
  {
    id: 'vercel-analytics',
    name: 'Vercel Analytics',
    kind: 'analytics',
    privacySummary:
      'Medición agregada de visitas (Web Analytics) solo tras consentimiento de analítica y solo en despliegues de Vercel. No usa cookies propias documentadas por la librería.',
    requiresAnalyticsConsent: true
    // Sin orígenes CSP: en Vercel el script y los envíos van por /_vercel/insights,
    // del propio origen (decisión 0048).
  },
  {
    id: 'umami',
    name: 'Umami Cloud',
    kind: 'analytics',
    privacySummary:
      'Medición de visitas y de acciones del embudo (clics en botones de contacto, envíos del formulario, origen de campaña) solo tras consentimiento de analítica. No usa cookies ni identificadores persistentes; los datos se guardan en la región de la UE de Umami.',
    requiresAnalyticsConsent: true,
    // Envío directo a /api/send con fetch (src/lib/tracking/umami.ts): sin script de terceros.
    connectSrc: ['https://gateway.umami.is']
  },
  {
    id: 'vercel-speed-insights',
    name: 'Vercel Speed Insights',
    kind: 'analytics',
    privacySummary:
      'Métricas de rendimiento (Core Web Vitals) solo tras consentimiento de analítica y solo en despliegues de Vercel.',
    requiresAnalyticsConsent: true
    // Sin orígenes CSP: script y envíos por /_vercel/speed-insights (decisión 0048).
  }
] as const;

/** Encargados que aparecen en /privacidad (todos). */
export function privacyProcessors(): readonly Processor[] {
  return PROCESSORS;
}

/**
 * Medición que este build puede activar tras el consentimiento.
 * Umami va en todos; Vercel Analytics y Speed Insights solo en el build de Vercel.
 */
export function cmpAnalyticsProcessors(): readonly Processor[] {
  return PROCESSORS.filter((processor) => {
    if (processor.kind !== 'analytics') return false;
    if (hostingTarget() === 'amplify') return processor.id === 'umami';
    return true;
  });
}

/** Nombres de esa medición, para el aviso de cookies. */
export function cmpAnalyticsLabel(): string {
  const names = cmpAnalyticsProcessors().map((processor) => processor.name);
  if (names.length === 0) return 'la medición de visitas';
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

/**
 * Orígenes únicos para una directiva CSP. Con `candidate`, sin los de encargados
 * marcados con `cspCandidateRemoval` (la política Report-Only que observa si sobran).
 */
export function cspOrigins(
  field: 'scriptSrc' | 'connectSrc' | 'imgSrc',
  { candidate = false }: { candidate?: boolean } = {}
): readonly string[] {
  const set = new Set<string>();
  for (const p of PROCESSORS) {
    if (candidate && p.cspCandidateRemoval) continue;
    const list = p[field];
    if (!list) continue;
    for (const origin of list) set.add(origin);
  }
  return [...set].sort();
}

/** Hosts de terceros que el JS de producción puede nombrar. */
export function allowedThirdPartyHosts(): readonly string[] {
  const hosts = new Set<string>();
  for (const field of ['scriptSrc', 'connectSrc', 'imgSrc'] as const) {
    for (const origin of cspOrigins(field)) {
      try {
        hosts.add(new URL(origin).host);
      } catch {
        /* ignore */
      }
    }
  }
  return [...hosts].sort();
}
