#!/usr/bin/env bash
# Matriz mínima en un motor distinto de Chromium (issue #232).
#
# Ejecuta las suites de accesibilidad, teclado, reflujo y chrome sobre el build
# ya generado. No forma parte del CI: Playwright descarga el motor y, en Linux
# sin dependencias de sistema, exige `sudo pnpm exec playwright install-deps`.
#
# Uso: pnpm build && bash scripts/audit/browser-matrix.sh firefox
#      pnpm build && bash scripts/audit/browser-matrix.sh webkit
set -euo pipefail

ENGINE="${1:-firefox}"
ROOT="${SMOKE_ROOT:-.vercel/output/static}"

if [[ ! -d "$ROOT" ]]; then
  echo "error: no existe ${ROOT}. Ejecuta pnpm build antes." >&2
  exit 1
fi

if [[ "$ENGINE" != "firefox" && "$ENGINE" != "webkit" ]]; then
  echo "error: motor no soportado: ${ENGINE} (firefox|webkit)" >&2
  exit 1
fi

SPECS=(
  tests/e2e/a11y.spec.ts
  tests/e2e/chrome.spec.ts
  tests/e2e/cp09-a11y-ux.spec.ts
  tests/e2e/home-grid-nav.spec.ts
  tests/e2e/skip-link.spec.ts
  tests/e2e/objetivos-tactiles.spec.ts
)

echo "Matriz ${ENGINE}: ${#SPECS[@]} suites"
PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 CI=1 \
  pnpm exec playwright test --config=playwright.matrix.config.ts --browser="$ENGINE" "${SPECS[@]}" "$@"
