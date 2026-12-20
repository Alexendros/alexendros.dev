/**
 * Destino de despliegue del build: `vercel` (por defecto, producción actual) o
 * `amplify` (AWS Amplify, `DEPLOY_TARGET=amplify`). Mientras dure la migración
 * conviven los dos; cada script de post-build lee de aquí la carpeta de salida.
 */
import { join } from 'node:path';

export const TARGETS = /** @type {const} */ (['vercel', 'amplify']);

/** @returns {'vercel' | 'amplify'} */
export function deployTarget(env = process.env) {
  const raw = String(env.DEPLOY_TARGET ?? '')
    .trim()
    .toLowerCase();
  if (!raw) return 'vercel';
  if (raw === 'vercel' || raw === 'amplify') return raw;
  throw new Error(`[deploy-target] DEPLOY_TARGET no válido: ${raw} (usa vercel o amplify)`);
}

/** Carpeta raíz de la salida del adaptador, relativa al repo. */
export function outputDir(target = deployTarget()) {
  return target === 'amplify' ? '.amplify' : '.vercel/output';
}

/** Carpeta con el HTML y los recursos estáticos, relativa al repo. */
export function staticDir(target = deployTarget()) {
  return join(outputDir(target), 'static');
}
