/** Ciclo sistema → claro → oscuro; sincroniza tema, iconos y localStorage. */

export type ThemeMode = 'system' | 'light' | 'dark';

const ORDER: readonly ThemeMode[] = ['system', 'light', 'dark'];

const MODE_NAME: Record<ThemeMode, string> = {
  system: 'sistema',
  light: 'claro',
  dark: 'oscuro'
};

/** Oscuridad resuelta que ve el usuario (sistema sigue prefers-color-scheme). */
export function resolvesDark(mode: ThemeMode, prefersDark = false): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return prefersDark;
}

/**
 * Avanza en orden documentado (sistema → claro → oscuro → sistema).
 * Si el candidato no cambia el aspecto respecto al modo actual, se salta
 * para que ningún clic sea visualmente nulo (p. ej. dark → sistema con
 * OS oscuro).
 */
export function nextThemeMode(mode: ThemeMode, prefersDark = false): ThemeMode {
  const currentDark = resolvesDark(mode, prefersDark);
  const start = ORDER.indexOf(mode);
  const from = start === -1 ? 0 : start;
  for (let step = 1; step <= ORDER.length; step += 1) {
    const candidate = ORDER[(from + step) % ORDER.length]!;
    if (resolvesDark(candidate, prefersDark) !== currentDark) return candidate;
  }
  return currentDark ? 'light' : 'dark';
}

export function labelFor(mode: ThemeMode, prefersDark = false): string {
  const next = nextThemeMode(mode, prefersDark);
  return `Tema: ${MODE_NAME[mode]}. Pulsar para ${MODE_NAME[next]}`;
}

function prefersDarkScheme(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function syncCmpDarkMode(mode: ThemeMode): void {
  const dark = resolvesDark(mode, prefersDarkScheme());
  document.documentElement.classList.toggle('cc--darkmode', dark);
}

/** `alexlight` y `alexdark` son los nombres anteriores: se leen y se reescriben. */
function readStored(): ThemeMode {
  try {
    const v = localStorage.getItem('theme');
    if (v === 'light' || v === 'alexlight') return 'light';
    if (v === 'dark' || v === 'alexdark') return 'dark';
  } catch {
    /* private mode / storage blocked */
  }
  return 'system';
}

function writeStored(mode: ThemeMode): void {
  try {
    if (mode === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', mode);
  } catch {
    /* private mode / storage blocked */
  }
}

/** Fondos claro y oscuro que Layout escribió en los dos `<meta>` del HTML. */
let themeColors: readonly string[] = [];

function applyThemeColor(mode: ThemeMode) {
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColors.length === 0) themeColors = Array.from(metas, (meta) => meta.content);
  const [light, dark] = themeColors;
  metas.forEach((meta, index) => {
    const next = mode === 'system' ? themeColors[index] : mode === 'dark' ? dark : light;
    if (next) meta.content = next;
  });
}

function syncIcons(button: HTMLButtonElement, mode: ThemeMode) {
  const icons = button.querySelectorAll<HTMLElement>('[data-theme-icon]');
  icons.forEach((el) => {
    const match = el.dataset.themeIcon === mode;
    el.hidden = !match;
    el.setAttribute('aria-hidden', match ? 'false' : 'true');
  });
}

function applyMode(mode: ThemeMode, input: HTMLInputElement, button: HTMLButtonElement) {
  const root = document.documentElement;
  const prefersDark = prefersDarkScheme();
  if (mode === 'system') {
    root.removeAttribute('data-theme');
    input.checked = false;
  } else {
    root.setAttribute('data-theme', mode);
    input.checked = mode === 'dark';
  }
  writeStored(mode);
  button.setAttribute('aria-label', labelFor(mode, prefersDark));
  syncIcons(button, mode);
  applyThemeColor(mode);
  syncCmpDarkMode(mode);
}

export function initThemeToggle(): void {
  document.documentElement.classList.add('js');
  const input = document.querySelector<HTMLInputElement>('[data-theme-input]');
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!input || !button) return;
  // Idempotente: el chunk de Layout no debe registrar el clic dos veces.
  if (button.dataset.themeBound === '1') return;
  button.dataset.themeBound = '1';

  let mode = readStored();
  applyMode(mode, input, button);

  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    mode = nextThemeMode(mode, prefersDarkScheme());
    applyMode(mode, input, button);
  });
}
