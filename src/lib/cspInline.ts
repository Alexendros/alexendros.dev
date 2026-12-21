/** Contenidos inline estables usados por Layout y por la CSP (hashes). */

// `vendor` va después de `base` (para que el reset de Tailwind no anule los
// componentes) y antes de `components`/`utilities` (para que lo propio y las
// utilidades ganen sin !important).
export const LAYER_ORDER_STYLE =
  '@layer properties, reset, theme, base, vendor, components, utilities;';

/** Debe coincidir byte a byte con src/scripts/theme-init.js. */
export const THEME_INIT_SOURCE = `(function () {
  try {
    var root = document.documentElement;
    root.classList.add('js');
    var stored = localStorage.getItem('theme');
    if (stored === 'alexlight') stored = 'light';
    if (stored === 'alexdark') stored = 'dark';
    if (stored === 'light' || stored === 'dark') {
      root.setAttribute('data-theme', stored);
    }
    var dark =
      stored === 'dark' ||
      (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('cc--darkmode', dark);
  } catch (err) {
    void err;
  }
})();
`;
