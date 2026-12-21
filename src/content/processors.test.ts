import { describe, expect, it, vi } from 'vitest';
import {
  allowedThirdPartyHosts,
  cmpAnalyticsLabel,
  cmpAnalyticsProcessors,
  cspOrigins,
  hostingTarget,
  privacyProcessors
} from './processors';

describe('processors', () => {
  it('incluye Proton, Upstash, Vercel hosting y medición', () => {
    const ids = privacyProcessors()
      .map((p) => p.id)
      .sort();
    expect(ids).toEqual([
      'proton',
      'umami',
      'upstash',
      'vercel-analytics',
      'vercel-hosting',
      'vercel-speed-insights'
    ]);
  });

  it('solo autoriza la ingesta de Umami en connect-src; Vercel va por /_vercel (0048)', () => {
    expect(cspOrigins('scriptSrc')).toEqual([]);
    expect(cspOrigins('imgSrc')).toEqual([]);
    expect(cspOrigins('connectSrc')).toEqual(['https://gateway.umami.is']);
    expect(allowedThirdPartyHosts()).toEqual(['gateway.umami.is']);
  });

  it('la candidata Report-Only no retira orígenes sin marcar', () => {
    expect(cspOrigins('connectSrc', { candidate: true })).toEqual(cspOrigins('connectSrc'));
  });

  it('el alojamiento sigue el destino del build', () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    expect(hostingTarget()).toBe('amplify');
    vi.unstubAllGlobals();
    expect(hostingTarget()).toBe('vercel');
  });

  it('el aviso de cookies nombra Umami y, solo en Vercel, las herramientas de Vercel', () => {
    expect(cmpAnalyticsProcessors().map((p) => p.id)).toEqual([
      'vercel-analytics',
      'umami',
      'vercel-speed-insights'
    ]);
    expect(cmpAnalyticsLabel()).toBe('Vercel Analytics, Umami Cloud y Vercel Speed Insights');
  });

  it('en Amplify el aviso de cookies nombra solo Umami', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.resetModules();
    const mod = await import('./processors');
    expect(mod.cmpAnalyticsProcessors().map((p) => p.id)).toEqual(['umami']);
    expect(mod.cmpAnalyticsLabel()).toBe('Umami Cloud');
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('en Amplify no hay Upstash: el control de abusos va en la base del backend (0052)', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.resetModules();
    const mod = await import('./processors');
    const ids = mod.privacyProcessors().map((p) => p.id);
    expect(ids).toContain('aws-amplify');
    expect(ids).not.toContain('upstash');
    expect(mod.privacyProcessors()[0]?.privacySummary).toContain('SHA-256');
    vi.unstubAllGlobals();
    vi.resetModules();
  });
});
