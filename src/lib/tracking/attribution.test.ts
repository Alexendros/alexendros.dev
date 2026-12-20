import { describe, expect, it } from 'vitest';
import { attributionFrom } from './attribution';

describe('attributionFrom', () => {
  it('usa utm_source/utm_medium/utm_campaign cuando existen', () => {
    expect(
      attributionFrom(
        '?utm_source=Google&utm_medium=cpc&utm_campaign=Webs-Valencia',
        '',
        'alexendros.dev'
      )
    ).toBe('google/cpc/webs-valencia');
  });

  it('marca el medio como none si solo hay utm_source', () => {
    expect(attributionFrom('?utm_source=telegram', '', 'alexendros.dev')).toBe('telegram/none');
  });

  it('usa el dominio del referente externo sin www', () => {
    expect(attributionFrom('', 'https://www.google.com/search?q=x', 'alexendros.dev')).toBe(
      'google.com'
    );
  });

  it('trata el propio dominio y la ausencia de referente como directo', () => {
    expect(attributionFrom('', 'https://alexendros.dev/servicios/', 'alexendros.dev')).toBe(
      'direct'
    );
    expect(attributionFrom('', '', 'alexendros.dev')).toBe('direct');
  });

  it('limpia caracteres no seguros y limita la longitud', () => {
    const value = attributionFrom(`?utm_source=<script>${'x'.repeat(100)}`, '', 'alexendros.dev');
    expect(value).not.toMatch(/[<>]/);
    expect(value.length).toBeLessThanOrEqual(60);
  });
});
