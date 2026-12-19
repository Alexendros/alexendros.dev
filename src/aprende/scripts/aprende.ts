/**
 * Interacción de /aprende: definiciones emergentes, copiar código, filtros de
 * tabla, selector, repaso, carrusel, búsqueda del glosario y progreso opcional.
 * Sin innerHTML: todo el contenido sale del HTML ya renderizado.
 */
import { decidir, type Respuestas } from '../contenido/selector';
import { track } from '../../lib/tracking/events';

const CLAVE_PROGRESO = 'aprende_progreso';

type Progreso = Record<string, { aciertos: number; total: number }>;

function leerProgreso(): Progreso | null {
  try {
    const raw = localStorage.getItem(CLAVE_PROGRESO);
    return raw ? (JSON.parse(raw) as Progreso) : null;
  } catch {
    return null;
  }
}

function guardarProgreso(p: Progreso | null): void {
  try {
    if (p) localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(p));
    else localStorage.removeItem(CLAVE_PROGRESO);
  } catch {
    /* almacenamiento no disponible: el progreso es opcional */
  }
}

/* ---------- Definiciones emergentes ---------- */

function initTooltips(raiz: HTMLElement): void {
  const tip = document.createElement('div');
  tip.className = 'ds-popover aprende-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  document.body.append(tip);
  let actual: HTMLElement | null = null;
  let cerrar = 0;
  let puntero = 'mouse';
  let previo: HTMLElement | null = null;

  const colocar = () => {
    if (!actual) return;
    const r = actual.getBoundingClientRect();
    const ancho = document.documentElement.clientWidth;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const left = Math.max(8, Math.min(r.left, ancho - w - 8));
    let top = r.bottom + 6;
    if (top + h > window.innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  };

  const mostrar = (el: HTMLElement) => {
    const id = el.getAttribute('aria-describedby');
    const def = id ? document.getElementById(id) : null;
    if (!def) return;
    window.clearTimeout(cerrar);
    actual = el;
    tip.replaceChildren(...[...def.childNodes].map((n) => n.cloneNode(true)));
    tip.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    tip.hidden = false;
    colocar();
  };
  const ocultar = (diferido = false) => {
    window.clearTimeout(cerrar);
    const fin = () => {
      tip.hidden = true;
      actual = null;
    };
    if (diferido) cerrar = window.setTimeout(fin, 150);
    else fin();
  };
  const objetivo = (e: Event) =>
    (e.target as Element | null)?.closest?.<HTMLElement>('.ds-term, .tok') ?? null;

  raiz.addEventListener('pointerover', (e) => {
    const el = objetivo(e);
    if (el && (e as PointerEvent).pointerType === 'mouse') mostrar(el);
  });
  raiz.addEventListener('pointerout', (e) => {
    if (objetivo(e) && (e as PointerEvent).pointerType === 'mouse') ocultar(true);
  });
  tip.addEventListener('pointerover', () => window.clearTimeout(cerrar));
  tip.addEventListener('pointerout', () => ocultar(true));
  raiz.addEventListener('focusin', (e) => {
    const el = objetivo(e);
    if (el) mostrar(el);
  });
  raiz.addEventListener('focusout', (e) => {
    if (objetivo(e)) ocultar();
  });
  raiz.addEventListener('pointerdown', (e) => {
    puntero = e.pointerType;
    previo = actual; // antes de que focusin lo cambie
  });
  raiz.addEventListener('click', (e) => {
    const el = objetivo(e);
    // Al tocar (no con ratón ni teclado), el primer toque muestra la definición y el segundo navega.
    if (el?.matches('a.ds-term') && e.detail > 0 && puntero !== 'mouse' && previo !== el) {
      e.preventDefault();
      mostrar(el);
      previo = el;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') ocultar();
  });
  document.addEventListener('click', (e) => {
    if (actual && !objetivo(e) && !tip.contains(e.target as Node)) ocultar();
  });
  window.addEventListener('scroll', colocar, { passive: true, capture: true });
  window.addEventListener('resize', colocar);
}

/* ---------- Copiar ---------- */

function initCopiar(raiz: HTMLElement): void {
  raiz.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-copiar]');
    if (!b) return;
    const original = b.textContent;
    try {
      await navigator.clipboard.writeText(b.dataset.copiar ?? '');
      b.textContent = 'Copiado';
    } catch {
      b.textContent = 'No se pudo copiar';
    }
    window.setTimeout(() => (b.textContent = original), 1600);
  });
}

/* ---------- Filtro de tablas ---------- */

function initFiltros(raiz: HTMLElement): void {
  raiz.querySelectorAll<HTMLElement>('[data-tabla]').forEach((t) => {
    const input = t.querySelector<HTMLInputElement>('[data-filtro]');
    if (!input) return;
    const filas = [...t.querySelectorAll<HTMLTableRowElement>('tbody tr')];
    const vacia = t.querySelector<HTMLElement>('[data-vacia]');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let visibles = 0;
      for (const f of filas) {
        const ok = !q || (f.textContent ?? '').toLowerCase().includes(q);
        f.hidden = !ok;
        if (ok) visibles++;
      }
      if (vacia) vacia.hidden = visibles > 0;
    });
  });
}

/* ---------- Selector ---------- */

function initSelector(raiz: HTMLElement): void {
  const form = raiz.querySelector<HTMLFormElement>('[data-selector]');
  if (!form) return;
  const salida = form.querySelector<HTMLElement>('[data-resultado]');
  const campo = (k: string) => form.querySelector<HTMLElement>(`[data-r="${k}"]`);
  const actualizar = () => {
    const datos = new FormData(form);
    const r = Object.fromEntries(datos.entries()) as Respuestas;
    if (!salida || Object.keys(r).length < 4) return;
    const rec = decidir(r);
    campo('lenguaje')!.textContent = rec.lenguaje;
    campo('solucion')!.textContent = rec.solucion;
    campo('motivo')!.textContent = rec.motivo;
    salida.hidden = false;
    track('aprende_selector_resuelto', { lenguaje: rec.lenguaje, solucion: rec.solucion });
  };
  form.addEventListener('change', actualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => {
    if (salida) salida.hidden = true;
  });
}

/* ---------- Repaso ---------- */

function initRepaso(raiz: HTMLElement): void {
  const bloque = raiz.querySelector<HTMLElement>('[data-repaso]');
  if (!bloque) return;
  const num = bloque.dataset.repaso ?? '';
  const total = Number(bloque.dataset.total);
  const preguntas = [...bloque.querySelectorAll<HTMLFieldSetElement>('fieldset[data-correcta]')];
  const salida = bloque.querySelector<HTMLElement>('[data-total-texto]');
  const repetir = bloque.querySelector<HTMLButtonElement>('[data-repetir]');
  // La métrica cuenta repasos completados por carga de página, no intentos:
  // «Repetir el repaso» no vuelve a emitirla, aunque el progreso sí se actualiza.
  let completadoEmitido = false;
  bloque.classList.add('repaso-activo');
  bloque.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const fs = input.closest<HTMLFieldSetElement>('fieldset[data-correcta]');
    if (!fs || fs.dataset.respondida) return;
    const correcta = fs.dataset.correcta;
    const acierto = input.value === correcta;
    fs.dataset.respondida = acierto ? 'bien' : 'mal';
    fs.querySelectorAll<HTMLInputElement>('input').forEach((i) => {
      i.disabled = true;
      const op = i.closest('label');
      if (i.value === correcta) op?.setAttribute('data-estado', 'correcta');
      else if (i === input) op?.setAttribute('data-estado', 'incorrecta');
    });
    const v = fs.querySelector<HTMLElement>('[data-veredicto]');
    if (v) {
      v.dataset.original ??= v.textContent ?? '';
      v.textContent = acierto ? 'Correcto.' : `No es esa. ${v.dataset.original}`;
    }
    const det = fs.querySelector('details');
    if (det) det.open = true;
    const hechas = preguntas.filter((p) => p.dataset.respondida);
    if (hechas.length === total && salida) {
      const aciertos = hechas.filter((p) => p.dataset.respondida === 'bien').length;
      salida.textContent = `Has acertado ${aciertos} de ${total}.`;
      if (!completadoEmitido) {
        completadoEmitido = true;
        track('aprende_repaso_completado', { tema: num, aciertos, total });
      }
      const p = leerProgreso();
      if (p) guardarProgreso({ ...p, [num]: { aciertos, total } });
      if (repetir) repetir.hidden = false;
    }
  });
  repetir?.addEventListener('click', () => {
    if (!repetir) return;
    for (const fs of preguntas) {
      delete fs.dataset.respondida;
      fs.querySelectorAll<HTMLInputElement>('input').forEach((i) => {
        i.disabled = false;
        i.checked = false;
        i.closest('label')?.removeAttribute('data-estado');
      });
      const v = fs.querySelector<HTMLElement>('[data-veredicto]');
      if (v?.dataset.original !== undefined) v.textContent = v.dataset.original;
      const det = fs.querySelector('details');
      if (det) det.open = false;
    }
    if (salida) salida.textContent = '';
    repetir.hidden = true;
    preguntas[0]?.querySelector<HTMLInputElement>('input')?.focus();
  });
}

/* ---------- Carrusel y progreso ---------- */

function initCarrusel(raiz: HTMLElement): void {
  const c = raiz.querySelector<HTMLElement>('[data-carrusel]');
  const pista = c?.querySelector<HTMLElement>('[data-pista]');
  if (!c || !pista) return;
  const diapositivas = [...pista.children] as HTMLElement[];
  const puntos = [...c.querySelectorAll<HTMLButtonElement>('[data-ir]')];
  const ir = (i: number) => {
    const d = diapositivas[Math.max(0, Math.min(diapositivas.length - 1, i))];
    pista.scrollTo({ left: d.offsetLeft - pista.offsetLeft, behavior: 'smooth' });
  };
  const indice = () => {
    const x = pista.scrollLeft;
    let mejor = 0;
    diapositivas.forEach((d, i) => {
      if (
        Math.abs(d.offsetLeft - pista.offsetLeft - x) <
        Math.abs(diapositivas[mejor].offsetLeft - pista.offsetLeft - x)
      )
        mejor = i;
    });
    return mejor;
  };
  const marcar = () => {
    const i = indice();
    puntos.forEach((p, n) => p.setAttribute('aria-current', n === i ? 'true' : 'false'));
  };
  c.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((b) =>
    b.addEventListener('click', () => ir(indice() + Number(b.dataset.dir)))
  );
  puntos.forEach((p) => p.addEventListener('click', () => ir(Number(p.dataset.ir))));
  pista.addEventListener('scroll', marcar, { passive: true });
  marcar();

  const casilla = raiz.querySelector<HTMLInputElement>('[data-guardar-progreso]');
  const pintar = () => {
    const p = leerProgreso();
    raiz.querySelectorAll<HTMLElement>('[data-progreso]').forEach((el) => {
      const r = p?.[el.dataset.progreso ?? ''];
      el.hidden = !r;
      el.textContent = r ? `Repaso: ${r.aciertos} de ${r.total} aciertos` : '';
    });
  };
  if (casilla) {
    casilla.checked = leerProgreso() !== null;
    casilla.addEventListener('change', () => {
      guardarProgreso(casilla.checked ? (leerProgreso() ?? {}) : null);
      pintar();
    });
  }
  pintar();
}

/* ---------- Glosario ---------- */

function initGlosario(raiz: HTMLElement): void {
  const g = raiz.querySelector<HTMLElement>('[data-glosario]');
  const input = g?.querySelector<HTMLInputElement>('[data-buscar]');
  if (!g || !input) return;
  const entradas = [...g.querySelectorAll<HTMLElement>('[data-entrada]')];
  const letras = [...g.querySelectorAll<HTMLElement>('[data-letra]')];
  const contador = g.querySelector<HTMLElement>('[data-contador]');
  const sin = g.querySelector<HTMLElement>('[data-sin-resultados]');
  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const textos = entradas.map((e) => norm(e.textContent ?? ''));
  let espera = 0;
  input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    let n = 0;
    entradas.forEach((e, i) => {
      const ok = !q || textos[i].includes(q);
      e.hidden = !ok;
      if (ok) n++;
    });
    letras.forEach((l) => (l.hidden = !l.querySelector('[data-entrada]:not([hidden])')));
    if (contador) contador.textContent = `${n} de ${entradas.length} términos`;
    if (sin) sin.hidden = n > 0;
    window.clearTimeout(espera);
    // Solo el número de resultados; nunca el texto buscado.
    if (q)
      espera = window.setTimeout(() => track('aprende_glosario_busqueda', { resultados: n }), 1200);
  });
}

/* ---------- Subnavegación activa ---------- */

function initSubnav(raiz: HTMLElement): void {
  const nav = raiz.querySelector<HTMLElement>('[data-subnav]');
  if (!nav || !('IntersectionObserver' in window)) return;
  const enlaces = new Map(
    [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].map((a) => [a.hash.slice(1), a])
  );
  const io = new IntersectionObserver(
    (obs) => {
      for (const o of obs) {
        if (!o.isIntersecting) continue;
        enlaces.forEach((a) => a.removeAttribute('aria-current'));
        const a = enlaces.get(o.target.id);
        a?.setAttribute('aria-current', 'location');
        const lista = a?.closest('ol');
        if (a && lista) lista.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
      }
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );
  enlaces.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}

export function initAprende(): void {
  const raiz = document.querySelector<HTMLElement>('[data-aprende]');
  if (!raiz) return;
  initTooltips(raiz);
  initCopiar(raiz);
  initFiltros(raiz);
  initSelector(raiz);
  initRepaso(raiz);
  initCarrusel(raiz);
  initGlosario(raiz);
  initSubnav(raiz);
}
