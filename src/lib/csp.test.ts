import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROCESSORS } from '../content/processors';
import {
  buildCsp,
  CSP_REPORT_TARGETS,
  CSP_REPORT_URI,
  cspHeaderValues,
  THEME_INIT_SOURCE
} from './csp';

describe('buildCsp', () => {
  it('no emite unsafe-inline ni orígenes de trackers retirados', () => {
    const policy = buildCsp({ withHashes: true });
    expect(policy).not.toMatch(/unsafe-inline/);
    expect(policy).not.toMatch(/unsafe-eval/);
    expect(policy).not.toMatch(/googletagmanager|facebook|clarity|posthog|licdn/i);
    expect(policy).toMatch(/script-src 'self'/);
    // Único origen externo: la ingesta de Umami, solo en connect-src (decisión 0051).
    expect(policy.match(/https:\/\/[^\s;]+/g)).toEqual(['https://gateway.umami.is']);
    expect(policy).toContain("connect-src 'self' https://gateway.umami.is;");
    expect(policy).toMatch(/sha256-/);
  });

  it('THEME_INIT_SOURCE coincide con theme-init.js', () => {
    const disk = readFileSync(resolve(process.cwd(), 'src/scripts/theme-init.js'), 'utf8');
    expect(THEME_INIT_SOURCE).toBe(disk);
  });

  it('canonicaliza el endpoint para evitar el redirect de trailingSlash', () => {
    expect(CSP_REPORT_URI).toBe('/api/csp-report/');
    const policy = buildCsp({ reportUri: CSP_REPORT_URI });
    expect(policy).toContain(`report-uri ${CSP_REPORT_URI};`);
    expect(policy).not.toMatch(/unsafe-inline/);
  });

  it('vercel.json coincide con cspHeaderValues', () => {
    const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')) as {
      headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };
    const globalHeaders = config.headers?.find((h) => h.source === '/(.*)')?.headers ?? [];
    const byKey = Object.fromEntries(globalHeaders.map((h) => [h.key.toLowerCase(), h.value]));
    const expected = cspHeaderValues();
    expect(byKey['content-security-policy']).toBe(expected.enforce);
    expect(byKey['content-security-policy-report-only']).toBe(expected.reportOnly ?? undefined);
    expect(byKey['reporting-endpoints']).toBe(expected.reportingEndpoints);
  });

  it('la efectiva reporta a ?d=enforce y la Report-Only solo existe si la candidata difiere', () => {
    const { enforce, reportOnly, reportingEndpoints } = cspHeaderValues();
    expect(enforce).toContain(
      `report-uri ${CSP_REPORT_TARGETS.enforce.uri}; report-to ${CSP_REPORT_TARGETS.enforce.group}`
    );
    const differs =
      buildCsp({ withHashes: true }) !== buildCsp({ withHashes: true, candidate: true });
    expect(reportOnly !== null).toBe(differs);
    expect(reportingEndpoints).toContain('csp-enforce="/api/csp-report/?d=enforce"');
    expect(reportingEndpoints.includes('csp-candidate')).toBe(differs);
  });

  it('la candidata conserva las directivas y retira solo los orígenes marcados', () => {
    const efectiva = buildCsp({ withHashes: true });
    const candidata = buildCsp({ withHashes: true, candidate: true });
    const directivas = (p: string) => p.split('; ').map((d) => d.split(' ')[0]);
    expect(directivas(candidata)).toEqual(directivas(efectiva));
    const retirados = PROCESSORS.filter((p) => p.cspCandidateRemoval).flatMap((p) => [
      ...(p.scriptSrc ?? []),
      ...(p.connectSrc ?? []),
      ...(p.imgSrc ?? [])
    ]);
    for (const origin of retirados) expect(candidata).not.toContain(origin);
    if (retirados.length === 0) expect(candidata).toBe(efectiva);
  });

  it('connect-src admite la ingesta de Umami (sin script de terceros)', () => {
    const efectiva = buildCsp({ withHashes: true });
    expect(efectiva).toContain("connect-src 'self' https://gateway.umami.is;");
    expect(efectiva).toMatch(/script-src 'self' 'sha256-[^;]+;/);
    expect(efectiva).not.toContain("script-src 'self' https://");
  });
});
