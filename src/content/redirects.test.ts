import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type Redirect = {
  source: string;
  destination: string;
  permanent?: boolean;
  statusCode?: number;
  has?: unknown[];
};

/** Vercel: permanent=true da 308; 301 y 302 se declaran con statusCode. */
function isPermanent(rule: Redirect | undefined): boolean {
  return rule?.permanent === true || rule?.statusCode === 301;
}

describe('redirecciones permanentes', () => {
  const raw = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')) as {
    redirects: Redirect[];
  };
  const unconditional = raw.redirects.filter((r) => !r.has);
  const bySource = new Map(unconditional.map((r) => [r.source, r]));

  it('R08: aliases históricos saltan a la página o ficha en un salto', () => {
    const expected: Array<[string, string]> = [
      ['/metodo', '/metodologia/'],
      ['/metodo/', '/metodologia/'],
      ['/valores', '/metodologia/'],
      ['/valores/', '/metodologia/'],
      ['/como-trabajo', '/metodologia/'],
      ['/como-trabajo/', '/metodologia/'],
      ['/proceso-y-entrega', '/metodologia/'],
      ['/proceso-y-entrega/', '/metodologia/'],
      ['/proyectos', '/referencias/'],
      ['/proyectos/', '/referencias/'],
      ['/proyectos/:path*', '/referencias/:path*'],
      ['/servicios/produccion-sitios-web', '/servicios/'],
      ['/servicios/produccion-sitios-web/', '/servicios/'],
      ['/servicios/auditorias', '/servicios/'],
      ['/servicios/auditorias/', '/servicios/'],
      ['/servicios/informe-comercial', '/servicios/'],
      ['/servicios/informe-comercial/', '/servicios/'],
      ['/servicios/cumplimiento-normativo', '/servicios/'],
      ['/servicios/cumplimiento-normativo/', '/servicios/'],
      ['/servicios/ciberseguridad', '/servicios/'],
      ['/servicios/ciberseguridad/', '/servicios/'],
      ['/servicios/consultoria-tecnologica', '/servicios/'],
      ['/servicios/consultoria-tecnologica/', '/servicios/'],
      ['/servicios/landing-10-dias', '/servicios/'],
      ['/servicios/landing-10-dias/', '/servicios/'],
      ['/servicios/sesion-profesional', '/servicios/'],
      ['/servicios/sesion-profesional/', '/servicios/'],
      ['/servicios/auditoria-normativa-ciberseguridad', '/servicios/'],
      ['/servicios/auditoria-normativa-ciberseguridad/', '/servicios/'],
      ['/servicios/web-para', '/servicios/'],
      ['/servicios/web-para/', '/servicios/'],
      ['/servicios/web-para/:path*', '/servicios/'],
      ['/aviso-legal', '/identidad/'],
      ['/aviso-legal/', '/identidad/'],
      ['/afiliados', '/'],
      ['/afiliados/', '/']
    ];

    for (const [source, destination] of expected) {
      const rule = bySource.get(source);
      expect(rule, source).toBeDefined();
      expect(rule?.destination).toBe(destination);
      expect(isPermanent(rule), source).toBe(true);
    }
  });

  it('cada redirección es permanente (301/308 en Vercel) y el destino no redirige otra vez', () => {
    const sources = new Set(unconditional.map((r) => r.source));
    for (const rule of unconditional) {
      expect(isPermanent(rule), rule.source).toBe(true);
      const destPath = rule.destination.split('#')[0] ?? rule.destination;
      if (destPath.startsWith('http')) continue;
      if (destPath.includes(':path*')) continue;
      const destNoSlash =
        destPath.endsWith('/') && destPath !== '/' ? destPath.slice(0, -1) : destPath;
      expect(
        sources.has(destPath) || sources.has(destNoSlash) || sources.has(`${destPath}/`),
        `${rule.source} → ${rule.destination} no debe ser otro source (un salto)`
      ).toBe(false);
      if (destPath !== '/') {
        expect(
          destPath.endsWith('/'),
          `${rule.source} debe apuntar a la URL canónica con barra`
        ).toBe(true);
      }
    }
  });

  it('las páginas retiradas ya no existen; experiencia, referencias y servicios sí', () => {
    expect(existsSync(resolve(process.cwd(), 'src/pages/servicios/informe-comercial.astro'))).toBe(
      false
    );
    expect(
      existsSync(resolve(process.cwd(), 'src/pages/servicios/cumplimiento-normativo.astro'))
    ).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/pages/servicios/ciberseguridad.astro'))).toBe(
      false
    );
    expect(existsSync(resolve(process.cwd(), 'src/pages/metodologia.astro'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/pages/valores.astro'))).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/pages/proceso-y-entrega.astro'))).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/pages/proyectos'))).toBe(false);
    expect(existsSync(resolve(process.cwd(), 'src/pages/experiencia.astro'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/pages/referencias/index.astro'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/pages/servicios/index.astro'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/pages/contacto.astro'))).toBe(true);
    expect(existsSync(resolve(process.cwd(), 'src/pages/metodo.astro'))).toBe(false);
  });
});
