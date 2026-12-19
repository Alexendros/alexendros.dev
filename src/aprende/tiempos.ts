import { textosDe } from './marcado';
import type { Tema } from './tipos';

const PALABRAS_POR_MINUTO = 200;
const redondear5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

/** Minutos de lectura del texto del tema (sin contar el código). */
export function minutosLectura(tema: Tema): number {
  const sinCodigo = tema.secs.flatMap((s) =>
    s.b.flatMap((b) =>
      b.k === 'code' ? [b.nota] : b.k === 'ej' ? b.items.map((i) => `${i.t} ${i.d}`) : textosDe(b)
    )
  );
  const textos = [tema.lead, ...tema.obj, ...tema.res, ...sinCodigo, ...tema.secs.map((s) => s.s)];
  const palabras = textos.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / PALABRAS_POR_MINUTO));
}

/** Minutos de práctica: 20 de base y 8 por cada ejemplo o plantilla ejecutable. */
export function minutosPractica(tema: Tema): number {
  const ejercicios = tema.secs
    .flatMap((s) => s.b)
    .reduce(
      (n, b) => n + (b.k === 'ej' ? b.items.length : b.k === 'anat' || b.k === 'code' ? 1 : 0),
      0
    );
  return redondear5(20 + ejercicios * 8);
}
