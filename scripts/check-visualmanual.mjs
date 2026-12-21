import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const VENDOR_DIR = 'src/styles/vendor/visualmanual';
const EXPECTED_VERSION = '2.3.0';
const EXPECTED_LICENSE = 'MIT';
const SRI_FILES = ['tokens.css', 'components.css'];

/**
 * Verifica la copia vendida de VisualManual: cada byte de `files[]` debe
 * corresponder a su `sha256` y a su `sri` declarados, `sri.json` debe coincidir
 * con el manifiesto, la licencia debe ser MIT y la versión la fijada.
 */
export function verifyVisualManual(root = process.cwd()) {
  const vendor = join(root, VENDOR_DIR);
  const manifestPath = join(vendor, 'manifest.json');
  const failures = [];

  if (!existsSync(manifestPath)) {
    return {
      version: null,
      files: 0,
      failures: [`${VENDOR_DIR}/manifest.json: falta el manifiesto`]
    };
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      version: null,
      files: 0,
      failures: [`${VENDOR_DIR}/manifest.json: JSON no válido (${reason})`]
    };
  }

  if (manifest.version !== EXPECTED_VERSION) {
    failures.push(
      `${VENDOR_DIR}/manifest.json: versión ${JSON.stringify(manifest.version)}; se esperaba ${EXPECTED_VERSION}`
    );
  }

  const licensePath = join(vendor, 'LICENSE');
  if (!existsSync(licensePath)) {
    failures.push(`${VENDOR_DIR}/LICENSE: falta la licencia ${EXPECTED_LICENSE}`);
  } else if (!/\bMIT License\b/u.test(readFileSync(licensePath, 'utf8'))) {
    failures.push(`${VENDOR_DIR}/LICENSE: no declara «MIT License»`);
  }

  const entries = Array.isArray(manifest.files) ? manifest.files : [];
  if (entries.length === 0) {
    failures.push(`${VENDOR_DIR}/manifest.json: no declara ningún fichero en «files»`);
  }

  const declared = new Map();
  for (const entry of entries) {
    const path = typeof entry?.path === 'string' ? entry.path : '';
    const label = `${VENDOR_DIR}/${path}`;
    if (!path) {
      failures.push(`${VENDOR_DIR}/manifest.json: entrada de «files» sin ruta`);
      continue;
    }
    const absolute = resolve(vendor, path);
    if (isAbsolute(path) || !absolute.startsWith(vendor + sep)) {
      failures.push(`${label}: ruta fuera de la copia vendida`);
      continue;
    }
    if (!existsSync(absolute) || !statSync(absolute).isFile()) {
      failures.push(
        `${label}: falta el fichero (esperado sha256 ${entry.sha256 ?? 'sin declarar'})`
      );
      continue;
    }

    declared.set(path, entry);
    const bytes = readFileSync(absolute);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    if (sha256 !== entry.sha256) {
      failures.push(
        `${label}: sha256 no coincide (esperado ${entry.sha256 ?? 'sin declarar'}, calculado ${sha256})`
      );
    }

    if (entry.sri !== undefined) {
      const sri = `sha384-${createHash('sha384').update(bytes).digest('base64')}`;
      if (sri !== entry.sri) {
        failures.push(`${label}: sri no coincide (esperado ${entry.sri}, calculado ${sri})`);
      }
    }
  }

  const sriPath = join(vendor, 'sri.json');
  if (existsSync(sriPath)) {
    let published;
    try {
      published = JSON.parse(readFileSync(sriPath, 'utf8'));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      failures.push(`${VENDOR_DIR}/sri.json: JSON no válido (${reason})`);
      published = null;
    }
    if (published) {
      for (const path of SRI_FILES) {
        const manifestSri = declared.get(path)?.sri;
        if (manifestSri === undefined) {
          failures.push(`${VENDOR_DIR}/manifest.json: falta el sri de ${path}`);
          continue;
        }
        if (published[path] !== manifestSri) {
          failures.push(
            `${VENDOR_DIR}/sri.json: ${path} declara ${published[path] ?? 'nada'}; el manifiesto fija ${manifestSri}`
          );
        }
      }
    }
  }

  return { version: manifest.version, files: entries.length, failures };
}

/** Capa propia: único fichero que puede reasignar tokens del sistema. */
const EXTENSION_FILE = 'src/styles/extension.css';

/** Excepción de accesibilidad (objetivos táctiles de 44 px); lista cerrada. */
export const ALLOWED_OVERRIDES = [
  '--ds-control-height',
  '--ds-control-height-sm',
  '--ds-target-min'
];

const SOURCE_EXT = /\.(?:css|astro|ts|js)$/u;
const TEST_FILE = /\.test\.ts$/u;
const COLOR_LITERAL =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/giu;

function sourceFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === 'vendor' ? [] : sourceFiles(path);
    return SOURCE_EXT.test(entry.name) && !TEST_FILE.test(entry.name) ? [path] : [];
  });
}

/**
 * VisualManual es la única fuente de valores visuales. Fuera de la copia vendida:
 * - ningún fichero declara `--ds-*`, salvo ALLOWED_OVERRIDES en extension.css;
 * - toda referencia `var(--ds-*)` existe en `tokens.css`;
 * - el CSS propio no contiene colores literales ni `@font-face`.
 */
export function verifyCanonical(root = process.cwd()) {
  const tokensPath = join(root, VENDOR_DIR, 'tokens.css');
  if (!existsSync(tokensPath)) return [];
  const known = new Set(readFileSync(tokensPath, 'utf8').match(/--ds-[\w-]+(?=\s*:)/gu) ?? []);
  const failures = [];
  for (const path of sourceFiles(join(root, 'src'))) {
    const file = relative(root, path).split(sep).join('/');
    const source = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '');
    const declaration = /\.(?:css|astro)$/u.test(file)
      ? /(?<![\w-])(--ds-[\w-]+)\s*:/gu
      : /setProperty\(\s*['"`](--ds-[\w-]+)/gu;
    for (const [, name] of source.matchAll(declaration)) {
      if (file === EXTENSION_FILE && ALLOWED_OVERRIDES.includes(name)) continue;
      failures.push(`${file}: reasigna ${name}; el valor lo fija VisualManual`);
    }
    for (const [, name] of source.matchAll(/var\(\s*(--ds-[\w-]+)/gu)) {
      if (!known.has(name)) failures.push(`${file}: ${name} no existe en VisualManual`);
    }
    if (!file.endsWith('.css')) continue;
    for (const [literal] of source.matchAll(COLOR_LITERAL)) {
      failures.push(`${file}: color literal ${literal}; usa un token --ds-*`);
    }
    if (/@font-face/u.test(source)) {
      failures.push(`${file}: @font-face propia; las fuentes son las de VisualManual`);
    }
  }
  return failures;
}

function isDirectRun() {
  return process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
}

function rootFromArgs(argv) {
  const index = argv.indexOf('--root');
  return index === -1 ? process.cwd() : (argv[index + 1] ?? process.cwd());
}

if (isDirectRun()) {
  const root = rootFromArgs(process.argv.slice(2));
  const { version, files, failures } = verifyVisualManual(root);
  failures.push(...verifyCanonical(root));
  if (failures.length > 0) {
    console.error(`check-visualmanual: ${failures.length} fallo(s)\n${failures.join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`check-visualmanual: OK (VisualManual ${version}, ${files} ficheros)`);
  }
}
