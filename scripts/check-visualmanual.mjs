import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const VENDOR_DIR = 'src/styles/vendor/visualmanual';
const EXPECTED_VERSION = '2.3.0';
const EXPECTED_LICENSE = 'MIT';
const SRI_FILES = ['tokens.css', 'components.css'];
const BRIDGE_FILE = 'src/styles/alexendros.css';
const DARK_MEDIA = /^@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)$/u;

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

/**
 * Recorre una hoja CSS y devuelve sus reglas de estilo con las declaraciones
 * de propiedades personalizadas y la cadena de at-rules que las envuelve.
 * Basta para tokens.css y alexendros.css: sin cadenas con llaves.
 */
export function parseCustomPropertyRules(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//gu, '');
  const rules = [];
  const stack = [];
  let start = 0;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (char === '{') {
      stack.push({ prelude: source.slice(start, i).trim().replace(/\s+/gu, ' '), body: i + 1 });
      start = i + 1;
    } else if (char === '}') {
      const open = stack.pop();
      start = i + 1;
      if (!open || open.prelude.startsWith('@')) continue;
      const declarations = new Map();
      const body = source.slice(open.body, i).replace(/[^{}]*\{[^{}]*\}/gu, '');
      for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/gu)) {
        declarations.set(match[1], match[2].trim().replace(/\s+/gu, ' '));
      }
      rules.push({
        selector: open.prelude,
        atRules: stack.map((entry) => entry.prelude).filter((p) => p.startsWith('@')),
        declarations
      });
    } else if (char === ';' && stack.length === 0) {
      start = i + 1;
    }
  }
  return rules;
}

function selectors(rule) {
  return rule.selector.split(',').map((part) => part.trim().replace(/["']/gu, "'"));
}

function isDarkMediaRule(rule) {
  return rule.atRules.length === 1 && DARK_MEDIA.test(rule.atRules[0]);
}

/**
 * Cobertura del tema oscuro: cada `--ds-*` que VisualManual reasigna en
 * `[data-theme="dark"]` o en su bloque `@media (prefers-color-scheme: dark)`
 * debe estar mapeado en el bloque principal de alexendros.css (`:root`) y,
 * con el mismo valor, en su bloque de paridad dentro de la media query. Si
 * falta en el principal, alexdark hereda el gris claro del vendor; si falta o
 * difiere en la paridad, lo hereda quien sigue al sistema operativo.
 */
export function verifyDarkCoverage(root = process.cwd()) {
  const tokensPath = join(root, VENDOR_DIR, 'tokens.css');
  if (!existsSync(tokensPath)) return { tokens: 0, failures: [] };

  const darkTokens = new Set();
  for (const rule of parseCustomPropertyRules(readFileSync(tokensPath, 'utf8'))) {
    const list = selectors(rule);
    const themed =
      (rule.atRules.length === 0 && list.includes("[data-theme='dark']")) ||
      (isDarkMediaRule(rule) && list.includes(':root:not([data-theme])'));
    if (!themed) continue;
    for (const name of rule.declarations.keys()) {
      if (name.startsWith('--ds-')) darkTokens.add(name);
    }
  }
  if (darkTokens.size === 0) return { tokens: 0, failures: [] };

  const bridgePath = join(root, BRIDGE_FILE);
  if (!existsSync(bridgePath)) {
    return {
      tokens: darkTokens.size,
      failures: [`${BRIDGE_FILE}: falta la capa de personalización`]
    };
  }

  const rules = parseCustomPropertyRules(readFileSync(bridgePath, 'utf8'));
  const main = new Map();
  const parity = new Map();
  for (const rule of rules) {
    const list = selectors(rule);
    const target =
      rule.atRules.length === 0 && list.includes(':root')
        ? main
        : isDarkMediaRule(rule) && list.includes(':root:not([data-theme])')
          ? parity
          : null;
    if (!target) continue;
    for (const [name, value] of rule.declarations) target.set(name, value);
  }

  const failures = [];
  for (const name of [...darkTokens].sort()) {
    if (!main.has(name)) {
      failures.push(`${BRIDGE_FILE}: ${name} no está mapeado en :root (el vendor lo oscurece)`);
      continue;
    }
    if (!parity.has(name)) {
      failures.push(
        `${BRIDGE_FILE}: ${name} falta en el bloque @media (prefers-color-scheme: dark)`
      );
    } else if (parity.get(name) !== main.get(name)) {
      failures.push(
        `${BRIDGE_FILE}: ${name} vale ${parity.get(name)} en el bloque oscuro y ${main.get(name)} en :root`
      );
    }
  }
  return { tokens: darkTokens.size, failures };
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
  const dark = verifyDarkCoverage(root);
  failures.push(...dark.failures);
  if (failures.length > 0) {
    console.error(`check-visualmanual: ${failures.length} fallo(s)\n${failures.join('\n')}`);
    process.exitCode = 1;
  } else {
    const coverage = dark.tokens > 0 ? `, ${dark.tokens} tokens oscuros cubiertos` : '';
    console.log(`check-visualmanual: OK (VisualManual ${version}, ${files} ficheros${coverage})`);
  }
}
