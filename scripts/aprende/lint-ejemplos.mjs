#!/usr/bin/env node
/**
 * Revisa la sintaxis de los ejemplos de código de /aprende sin ejecutarlos.
 * Bash/sh: `bash -n`/`sh -n` y, si está instalado, shellcheck -S error.
 * Python: análisis sintáctico con ast. TypeScript: transpileModule con diagnósticos.
 * Las units de systemd, los ficheros YAML, los prompts y los árboles de carpetas
 * se revisan a mano (docs/standards/aprende/ejemplos-verificados.md).
 *
 * Uso: node --import tsx scripts/aprende/lint-ejemplos.mjs
 */
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import { TEMAS } from '../../src/aprende/contenido/index.ts';

function bloques() {
  const out = [];
  for (const { num, tema } of TEMAS)
    for (const s of tema.secs)
      for (const b of s.b) {
        if (b.k === 'ej') for (const i of b.items) out.push({ num, nombre: i.t, c: i.c });
        if (b.k === 'code') out.push({ num, nombre: b.nota, c: b.t });
        if (b.k === 'anat')
          out.push({ num, nombre: b.nota, c: b.lines.map((l) => l[0]).join('\n') });
      }
  return out;
}

/** Lenguaje del bloque, o null si no se revisa automáticamente. */
export function lenguaje(c) {
  const l0 = c.split('\n')[0].trim();
  if (/^#!.*\b(bash)\b/.test(l0)) return 'bash';
  if (/^#!\/bin\/sh\b/.test(l0)) return 'sh';
  if (/^#!.*\b(python3?|uv run)\b/.test(l0) || /^import \w/.test(l0)) return 'python';
  if (/^\/\/ .*\.tsx?$/.test(l0)) return 'ts';
  if (c.includes(':=')) return null; // justfile
  const cmd = /^(?:sudo )?[a-z][\w.-]*(?:\s|$)/;
  const lineas = c.split('\n').filter((x) => x.trim() && !x.trim().startsWith('#'));
  if (lineas.length && cmd.test(lineas[0]) && !/^[a-z][\w-]*:/.test(lineas[0])) return 'bash';
  return null;
}

function ejecutar(cmd, args, entrada) {
  const r = spawnSync(cmd, args, { input: entrada, encoding: 'utf8' });
  if (r.error) return { falta: true };
  return { ok: r.status === 0, salida: `${r.stdout}${r.stderr}`.trim() };
}

const shellcheck = !ejecutar('shellcheck', ['--version'], '').falta;

function revisar({ c }, lang) {
  if (lang === 'bash' || lang === 'sh') {
    const n = ejecutar(lang, ['-n'], c);
    if (!n.ok) return n.salida;
    if (shellcheck) {
      const s = ejecutar(
        'shellcheck',
        ['-S', 'error', '-s', lang === 'sh' ? 'sh' : 'bash', '-'],
        c
      );
      if (!s.ok) return s.salida;
    }
    return null;
  }
  if (lang === 'python') {
    const r = ejecutar('python3', ['-c', 'import ast,sys; ast.parse(sys.stdin.read())'], c);
    return r.ok ? null : r.salida;
  }
  if (lang === 'ts') {
    const r = ts.transpileModule(c, {
      reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.Preserve }
    });
    const d = r.diagnostics ?? [];
    return d.length
      ? d.map((x) => ts.flattenDiagnosticMessageText(x.messageText, '\n')).join('\n')
      : null;
  }
  return null;
}

let fallos = 0;
let revisados = 0;
let omitidos = 0;
for (const b of bloques()) {
  const lang = lenguaje(b.c);
  if (!lang) {
    omitidos++;
    continue;
  }
  revisados++;
  const error = revisar(b, lang);
  if (error) {
    fallos++;
    console.error(`✗ tema ${b.num} · ${b.nombre} (${lang})\n${error}\n`);
  }
}
console.log(
  `lint-ejemplos: ${revisados} revisados, ${omitidos} de revisión manual, ${fallos} con errores${shellcheck ? '' : ' (sin shellcheck instalado)'}`
);
process.exit(fallos ? 1 : 0);
