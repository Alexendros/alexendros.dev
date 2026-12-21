import { describe, expect, it } from 'vitest';
import { GET as robots } from '../pages/designsystem/robots.txt';

describe('robots.txt de designsystem.alexendros.dev', () => {
  it('deniega el host y no apunta al sitemap del apex', async () => {
    const res = await robots({} as never);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    const texto = await res.text();
    expect(texto).toBe('User-agent: *\nDisallow: /\n');
    expect(texto).not.toContain('Sitemap:');
    expect(texto).not.toContain('alexendros.dev');
  });
});
