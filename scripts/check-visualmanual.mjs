import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const VENDOR_DIR = 'src/styles/vendor/visualmanual';
const EXPECTED_VERSION = '2.0.1';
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

function isDirectRun() {
  return process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
}

function rootFromArgs(argv) {
  const index = argv.indexOf('--root');
  return index === -1 ? process.cwd() : (argv[index + 1] ?? process.cwd());
}

if (isDirectRun()) {
  const { version, files, failures } = verifyVisualManual(rootFromArgs(process.argv.slice(2)));
  if (failures.length > 0) {
    console.error(`check-visualmanual: ${failures.length} fallo(s)\n${failures.join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`check-visualmanual: OK (VisualManual ${version}, ${files} ficheros)`);
  }
}
