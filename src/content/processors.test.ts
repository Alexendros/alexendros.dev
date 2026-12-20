import { describe, expect, it, vi } from 'vitest';
import { allowedThirdPartyHosts, cspOrigins, hostingTarget, privacyProcessors } from './processors';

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
});
