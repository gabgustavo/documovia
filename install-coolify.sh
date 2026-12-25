#!/usr/bin/env bash

echo "===================================="
echo "INICIO: install-coolify.sh"
echo "Fecha: $(date)"
echo "Usuario: $(whoami)"
echo "===================================="

set -euo pipefail

apt-get update

apt-get install -y \
  libglib2.0-0t64 \
  libnspr4 \
  libnss3 \
  libatk1.0-0t64 \
  libatk-bridge2.0-0t64 \
  libdbus-1-3 \
  libx11-6 \
  libxcomposite1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxrandr2 \
  libgbm1 \
  libexpat1 \
  libxcb1 \
  libxkbcommon0 \
  libasound2t64 \
  libatspi2.0-0t64 \
  libcups2t64 \
  libdrm2 \
  libpango-1.0-0 \
  libcairo2 \
  fonts-liberation

pnpm install --frozen-lockfile

export PLAYWRIGHT_BROWSERS_PATH=/app/.playwright

pnpm exec playwright install chromium

echo "===================================="
echo "VERIFICACIÓN DE CHROMIUM"

ldd "$(find "$PLAYWRIGHT_BROWSERS_PATH" \
  -type f -name chrome-headless-shell | head -n 1)" \
  | grep "not found" && exit 1 || true

echo "FINALIZADO: install-coolify.sh"
echo "===================================="
