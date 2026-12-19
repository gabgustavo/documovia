#!/bin/sh
set -eu

# Node 26 ejecuta TypeScript directamente (type stripping habilitado por defecto).
# Las migraciones son idempotentes: se aplican de forma controlada al arrancar.
node scripts/migrate.ts

# exec garantiza que el proceso reciba SIGTERM/SIGINT para el apagado graceful.
exec "$@"
