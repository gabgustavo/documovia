
#!/usr/bin/env bash
set -euo pipefail

echo "===================================="
echo "INICIO: install-coolify.sh"
echo "Fecha: $(date)"
echo "Usuario: $(whoami)"
echo "===================================="

pnpm install --frozen-lockfile

export PLAYWRIGHT_BROWSERS_PATH=/app/.playwright

pnpm exec playwright install chromium

echo "VERIFICANDO ARCHIVOS DE CHROMIUM..."

BROWSER="$(find "$PLAYWRIGHT_BROWSERS_PATH" \
  -type f -name chrome-headless-shell -print -quit)"

if [[ -z "$BROWSER" ]]; then
  echo "ERROR: No se encontró Chromium Headless Shell"
  exit 1
fi

MISSING="$(ldd "$BROWSER" | grep 'not found' || true)"

if [[ -n "$MISSING" ]]; then
  echo "ERROR: Faltan bibliotecas:"
  echo "$MISSING"
  exit 1
fi

echo "Chromium descargado y dependencias detectadas."
echo "FINALIZADO: install-coolify.sh"
echo "===================================="
