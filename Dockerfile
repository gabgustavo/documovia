# syntax=docker/dockerfile:1

# Imagen oficial mantenida de Node. Se requiere Node >= 24.7.0 porque
# crypto.argon2 (Argon2id nativo, ADR-003) no existe en versiones anteriores.
FROM node:26-bookworm-slim AS base

WORKDIR /app

# pnpm se activa con corepack usando la versión declarada en packageManager.
RUN corepack enable && corepack prepare pnpm@11.5.2 --activate

# ---------------------------------------------------------------------------
# deps: todas las dependencias (incluye dev) necesarias para compilar Astro.
# better-sqlite3 puede requerir compilación nativa: se instalan las herramientas.
# ---------------------------------------------------------------------------
FROM base AS deps

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---------------------------------------------------------------------------
# builder: genera dist/ con el adaptador @astrojs/node en modo standalone.
# No se copia .env ni se definen secretos: la configuración se inyecta en runtime.
# ---------------------------------------------------------------------------
FROM deps AS builder

COPY astro.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src

RUN pnpm build

# ---------------------------------------------------------------------------
# prod-deps: únicamente dependencias de producción, instaladas desde lockfile.
# ---------------------------------------------------------------------------
FROM base AS prod-deps

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

# ---------------------------------------------------------------------------
# runtime: imagen final, sin herramientas de compilación ni secretos.
# ---------------------------------------------------------------------------
FROM node:26-bookworm-slim AS runtime

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4321

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Usuario no root con UID/GID fijos. ./data se monta desde el host en producción;
# el host debe ser propiedad de este UID (ver docker-compose.yml).
RUN groupadd --system --gid 10001 nodeapp \
    && useradd --system --uid 10001 --gid nodeapp --create-home nodeapp \
    && mkdir -p /app/data/uploads /app/data/backups \
    && chown -R nodeapp:nodeapp /app/data

COPY --from=prod-deps --chown=nodeapp:nodeapp /app/node_modules ./node_modules
COPY --chown=nodeapp:nodeapp package.json ./
COPY --from=builder --chown=nodeapp:nodeapp /app/dist ./dist
# src/ incluye las migraciones SQL de Drizzle, necesarias para db:migrate.
COPY --from=builder --chown=nodeapp:nodeapp /app/src ./src
COPY --chown=nodeapp:nodeapp scripts ./scripts

COPY --chown=nodeapp:nodeapp scripts/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 0755 /usr/local/bin/docker-entrypoint.sh

# Documovia escucha en el puerto 4321 (Astro por defecto / @astrojs/node standalone).
# HOST=0.0.0.0 es obligatorio dentro del contenedor; PORT se puede sobrescribir.
EXPOSE 4321

# Health check sin dependencias extra: usa el cliente HTTP nativo de Node.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD node -e "const http = require('node:http'); const req = http.get('http://127.0.0.1:' + (process.env.PORT || '4321') + '/', (res) => { process.exit(res.statusCode < 500 ? 0 : 1); }); req.on('error', () => process.exit(1)); req.setTimeout(4000, () => { req.destroy(); process.exit(1); });"

# El entrypoint ejecuta las migraciones y usa exec para que PID 1 reciba SIGTERM.
USER nodeapp

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "./dist/server/entry.mjs"]
