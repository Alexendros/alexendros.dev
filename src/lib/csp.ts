// SSOT de la Content-Security-Policy de alexendros.dev.
// Orígenes de terceros desde src/content/processors.ts.
import { createHash } from 'node:crypto';
import { cspOrigins } from '../content/processors';
import { LAYER_ORDER_STYLE, THEME_INIT_SOURCE } from './cspInline';

export { LAYER_ORDER_STYLE, THEME_INIT_SOURCE } from './cspInline';

export const CSP_REPORT_URI = '/api/csp-report/';

export type CspDisposition = 'enforce' | 'report';

/**
 * Destino de reporte por política: cada una lleva su `?d=` y su grupo de
 * Reporting-Endpoints, para que el colector sepa la disposición aunque el
 * navegador no envíe el campo `disposition`.
 */
export const CSP_REPORT_TARGETS: Record<CspDisposition, { uri: string; group: string }> = {
  enforce: { uri: `${CSP_REPORT_URI}?d=enforce`, group: 'csp-enforce' },
  report: { uri: `${CSP_REPORT_URI}?d=report`, group: 'csp-candidate' }
};

export type CspDirectiveMap = Record<string, string[]>;

function sha256Csp(content: string): string {
  return `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;
}

/** Hashes de scripts inline conocidos (tema). */
export function inlineScriptHashes(): string[] {
  return [sha256Csp(THEME_INIT_SOURCE)];
}

/** Hashes de estilos inline conocidos (@layer). */
export function inlineStyleHashes(): string[] {
  return [sha256Csp(LAYER_ORDER_STYLE)];
}

export interface CspDirectiveOptions {
  /**
   * Política candidata: sin los orígenes de encargados marcados con
   * `cspCandidateRemoval` en processors.ts. Va en Report-Only para confirmar que
   * sobran antes de retirarlos de la efectiva; sin marcados, coincide con la
   * efectiva y no se emite.
   */
  candidate?: boolean;
}

/** Allowlists mínimas: self + orígenes de encargados (processors.ts). */
export function buildCspDirectives(opts: CspDirectiveOptions = {}): CspDirectiveMap {
  const pick = (field: 'scriptSrc' | 'connectSrc' | 'imgSrc') =>
    cspOrigins(field, { candidate: opts.candidate });
  const scriptExtra = pick('scriptSrc');
  const connectExtra = pick('connectSrc');
  const imgExtra = pick('imgSrc');
  return {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...scriptExtra],
    'style-src': ["'self'"],
    'img-src': ["'self'", 'data:', 'blob:', ...imgExtra],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...connectExtra],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"]
  };
}

/** Snapshot para tests que importan el objeto estático. */
export const CSP_DIRECTIVES: CspDirectiveMap = buildCspDirectives();

/** @deprecated Prefer inlineScriptHashes(). */
export const INLINE_SCRIPT_HASHES: string[] = [];

export interface BuildCspOptions extends CspDirectiveOptions {
  withHashes?: boolean;
  reportUri?: string;
  /** Grupo de report-to; por defecto `csp-endpoint`. */
  reportGroup?: string;
}

/** Construye la cadena CSP endurecida a partir del SSOT. */
export function buildCsp(opts: BuildCspOptions = {}): string {
  const d: CspDirectiveMap = JSON.parse(
    JSON.stringify(buildCspDirectives({ candidate: opts.candidate }))
  ) as CspDirectiveMap;
  if (opts.withHashes) {
    d['script-src'].push(...inlineScriptHashes());
    d['style-src'].push(...inlineStyleHashes());
  }
  const body = Object.entries(d)
    .map(([k, v]) => `${k} ${v.join(' ')}`.trim())
    .join('; ');
  if (!opts.reportUri) return body;
  return `${body}; report-uri ${opts.reportUri}; report-to ${opts.reportGroup ?? 'csp-endpoint'}`;
}

export interface CspHeaderValues {
  enforce: string;
  /** null cuando la candidata coincide con la efectiva: no hay nada que observar. */
  reportOnly: string | null;
  reportingEndpoints: string;
}

/**
 * Cabeceras CSP de vercel.json (SSOT para inject-csp-hashes y los tests).
 * La Report-Only solo se emite si la candidata difiere de la efectiva; si no,
 * cada violación se reportaría dos veces.
 */
export function cspHeaderValues(): CspHeaderValues {
  const same = buildCsp({ withHashes: true }) === buildCsp({ withHashes: true, candidate: true });
  const enforce = buildCsp({
    withHashes: true,
    reportUri: CSP_REPORT_TARGETS.enforce.uri,
    reportGroup: CSP_REPORT_TARGETS.enforce.group
  });
  const targets = same ? [CSP_REPORT_TARGETS.enforce] : Object.values(CSP_REPORT_TARGETS);
  return {
    enforce,
    reportOnly: same
      ? null
      : buildCsp({
          withHashes: true,
          candidate: true,
          reportUri: CSP_REPORT_TARGETS.report.uri,
          reportGroup: CSP_REPORT_TARGETS.report.group
        }),
    reportingEndpoints: targets.map(({ uri, group }) => `${group}="${uri}"`).join(', ')
  };
}
