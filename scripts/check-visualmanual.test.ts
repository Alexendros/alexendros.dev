import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const VENDOR = 'src/styles/vendor/visualmanual';

const BASE_FILES: Record<string, string> = {
  'tokens.css': ':root { --vm-acento: #123456; }\n',
  'components.css': '.vm-tarjeta { display: grid; }\n',
  'fonts/Geist-Variable.woff2': 'wOF2-fuente-de-prueba',
  'fonts/GeistMono-Variable.woff2': 'wOF2-fuente-mono-de-prueba'
};

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function sha256(content: string): string {
  return createHash('sha256').update(Buffer.from(content)).digest('hex');
}

function sri(content: string): string {
  return `sha384-${createHash('sha384').update(Buffer.from(content)).digest('base64')}`;
}

function tree(files: Record<string, string> = BASE_FILES, version = '2.3.0'): string {
  const root = mkdtempSync(join(tmpdir(), 'check-visualmanual-'));
  roots.push(root);
  const vendor = join(root, VENDOR);
  mkdirSync(vendor, { recursive: true });

  const entries = Object.entries(files).map(([path, content]) => {
    const absolute = join(vendor, path);
    mkdirSync(dirname(absolute), { recursive: true });
    writeFileSync(absolute, content);
    const entry: { path: string; sha256: string; sri?: string } = {
      path,
      sha256: sha256(content)
    };
    if (path.endsWith('.css')) entry.sri = sri(content);
    return entry;
  });

  writeFileSync(join(vendor, 'LICENSE'), 'MIT License\n\nCopyright (c) 2026 Prueba\n');
  writeFileSync(
    join(vendor, 'manifest.json'),
    `${JSON.stringify(
      { name: 'VisualManual', version, license: 'MIT', files: entries },
      null,
      2
    )}\n`
  );
  writeFileSync(
    join(vendor, 'sri.json'),
    `${JSON.stringify(
      Object.fromEntries(
        entries.filter((entry) => entry.sri).map((entry) => [entry.path, entry.sri])
      ),
      null,
      2
    )}\n`
  );

  return root;
}

function run(root: string) {
  return spawnSync(
    process.execPath,
    [join(process.cwd(), 'scripts/check-visualmanual.mjs'), '--root', root],
    { encoding: 'utf8' }
  );
}

describe('check-visualmanual', () => {
  it('acepta un árbol vendido con hashes, sri, licencia y versión correctos', () => {
    const result = run(tree());
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('check-visualmanual: OK (VisualManual 2.3.0, 4 ficheros)');
  });

  it('falla si un byte alterado cambia el sha256 de tokens.css', () => {
    const root = tree();
    const original = sha256(BASE_FILES['tokens.css']);
    const altered = ':root { --vm-acento: #654321; }\n';
    writeFileSync(join(root, VENDOR, 'tokens.css'), altered);

    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tokens.css: sha256 no coincide');
    expect(result.stderr).toContain(original);
    expect(result.stderr).toContain(sha256(altered));
  });

  it('falla si falta un fichero declarado en el manifiesto', () => {
    const root = tree();
    unlinkSync(join(root, VENDOR, 'tokens.css'));

    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tokens.css: falta el fichero');
  });

  it('falla si el sri del manifiesto no corresponde al contenido', () => {
    const root = tree();
    const manifestPath = join(root, VENDOR, 'manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest.files[0].sri = 'sha384-AAAA';
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tokens.css: sri no coincide');
    expect(result.stderr).toContain(sri(BASE_FILES['tokens.css']));
  });

  it('falla si sri.json no coincide con el manifiesto', () => {
    const root = tree();
    const sriPath = join(root, VENDOR, 'sri.json');
    const published = JSON.parse(readFileSync(sriPath, 'utf8'));
    published['components.css'] = 'sha384-BBBB';
    writeFileSync(sriPath, `${JSON.stringify(published, null, 2)}\n`);

    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('sri.json: components.css declara sha384-BBBB');
  });

  it('falla si la versión del manifiesto no es 2.3.0', () => {
    const result = run(tree(BASE_FILES, '2.1.0'));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('versión "2.1.0"; se esperaba 2.3.0');
  });

  it('falla si LICENSE no es MIT', () => {
    const root = tree();
    writeFileSync(join(root, VENDOR, 'LICENSE'), 'Apache License\nVersion 2.0\n');

    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('LICENSE: no declara «MIT License»');
  });
});

describe('check-visualmanual: cobertura del tema oscuro', () => {
  const DARK_TOKENS = `:root { --ds-scrim: #000; }
[data-theme="light"] { --ds-background: #fff; --ds-info: #00f; }
[data-theme="dark"] { --ds-background: #000; --ds-info: #9cf; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) { --ds-background: #000; --ds-info: #9cf; --ds-warning: #fa0; }
}
`;

  function bridge(root: string, css: string) {
    mkdirSync(join(root, 'src/styles'), { recursive: true });
    writeFileSync(join(root, 'src/styles/alexendros.css'), css);
  }

  const COMPLETE = `/* puente */
:root, :root[data-theme='alexdark'] {
  --ds-background: var(--bg);
  --ds-info: var(--info);
  --ds-warning: var(--warning);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    --ds-background: var(--bg);
    --ds-info: var(--info);
    --ds-warning: var(--warning);
  }
}
`;

  it('acepta un puente que cubre todos los tokens oscuros del vendor', () => {
    const root = tree({ ...BASE_FILES, 'tokens.css': DARK_TOKENS });
    bridge(root, COMPLETE);
    const result = run(root);
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('3 tokens oscuros cubiertos');
  });

  it('falla si un token oscuro no está mapeado en :root', () => {
    const root = tree({ ...BASE_FILES, 'tokens.css': DARK_TOKENS });
    bridge(root, COMPLETE.replace('  --ds-warning: var(--warning);\n}', '}'));
    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('--ds-warning no está mapeado en :root');
  });

  it('falla si falta en el bloque de paridad de prefers-color-scheme', () => {
    const root = tree({ ...BASE_FILES, 'tokens.css': DARK_TOKENS });
    bridge(root, COMPLETE.replace('    --ds-info: var(--info);\n', ''));
    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('--ds-info falta en el bloque @media');
  });

  it('falla si la paridad difiere del bloque principal', () => {
    const root = tree({ ...BASE_FILES, 'tokens.css': DARK_TOKENS });
    bridge(
      root,
      COMPLETE.replace('    --ds-background: var(--bg);', '    --ds-background: var(--card);')
    );
    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('--ds-background vale var(--card) en el bloque oscuro');
  });

  it('falla si el vendor oscurece tokens y no hay capa de personalización', () => {
    const result = run(tree({ ...BASE_FILES, 'tokens.css': DARK_TOKENS }));
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('src/styles/alexendros.css: falta la capa de personalización');
  });
});
