#!/usr/bin/env bash
# Build para AWS Amplify (amplify.jsonc → deploy.build). Salida en .amplify/.
# Los gates de tipos, lint y tests corren en GitHub Actions; aquí solo lo que
# protege la salida publicada, para gastar poco cómputo del plan Basic.
set -euo pipefail
export DEPLOY_TARGET=amplify

node scripts/check-visualmanual.mjs
node --import tsx scripts/inject-csp-hashes.mjs
astro build
node scripts/amplify-manifest.mjs
node scripts/check-public-pricing.mjs --require-build
node scripts/check-no-inline-modules.mjs
bash scripts/audit/check-leaks.sh src .amplify/static
