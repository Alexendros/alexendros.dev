export type Theme = 'light' | 'dark';

/**
 * Fondo de cada tema tal como lo declara VisualManual en `tokens.css`, para el
 * `theme-color` del navegador (`<meta>` no resuelve `var()`).
 */
export function themeBackground(tokensCss: string, theme: Theme): string {
  const block = tokensCss.match(new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`))?.[1];
  const value = block?.match(/--ds-background:\s*([^;]+);/)?.[1]?.trim();
  if (!value) throw new Error(`VisualManual no declara --ds-background en el tema ${theme}`);
  return value;
}
