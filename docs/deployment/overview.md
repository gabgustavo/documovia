# Despliegue y operaciones

> **Estado del proyecto:** la estrategia está **implementada y validada**. Existen `Dockerfile` multi-etapa, `docker-compose.yml`, flujo de CI en GitHub Actions y script de backup (`scripts/backup.ts`). La imagen Docker se construye y arranca correctamente; el backup se ha verificado con comprobación de integridad.

## Requisitos

- **Node >= 24.7.0** (necesario para `crypto.argon2` nativo, ADR-003).
- **pnpm** como gestor único, con lockfile reproducible (ADR-009).
- **SQLite >= 3.51.3** (ADR-004).
- Credenciales OAuth (Google, Facebook, Microsoft Entra ID) y SMTP pendientes; ver `docs/planning/STATUS.md`.

## Contenedores

Implementado:

- **Docker multi-etapa** (`Dockerfile`) que separa dependencias de construcción y de producción.
- Imagen base mantenida (`node:26-bookworm-slim`) y ejecución del proceso **como usuario no root** (UID/GID 10001).
- Dependencias de producción reducidas; sin secretos en la imagen.
- **Health check** que verifica el arranque y la respuesta del servidor.
- Manejo correcto de señales de terminación (`exec` en el entrypoint).
- Sin privilegios innecesarios.
- Puertos documentados (4321 por defecto, configurable con `PORT`).

Nota: Node 26 ya no incluye `corepack`, por lo que pnpm se instala con `npm install -g pnpm@11.5.2`.

## Persistencia

- La base de datos SQLite se almacena en un **volumen persistente**.
- Los recursos gestionados por `StorageProvider` residen en volúmenes persistentes o en almacenamiento externo, nunca en capas efímeras del contenedor.
- Las **migraciones se ejecutan de forma controlada** al arrancar o como paso explícito, nunca de manera ambigua.
- Permisos de archivos apropiados para el usuario no root.
- No se asume que múltiples instancias pueden escribir con seguridad sobre un sistema de archivos compartido: esa limitación de SQLite determina la estrategia de escalado.

## Backups y restauración

- Copias con la API consistente de SQLite: `sqlite.backup()`. **Prohibida** la copia en caliente del archivo activo.
- El backup incluye la base de datos y los recursos gráficos (`uploads/`).
- El script `scripts/backup.ts` (o `pnpm db:backup`) genera un directorio con la base de datos en modo `DELETE` (archivo único autocontenido) y una copia de `uploads/`, con permisos privados (700/600) y comprobación de integridad.
- La restauración se realiza en un entorno controlado y se verifica con una comprobación de integridad.

### Procedimiento de restauración

1. Detener la aplicación (o el contenedor) para evitar escrituras concurrentes.
2. Restaurar la base de datos: sustituir `DATABASE_PATH` por el archivo `documovia.db` del backup.
3. Restaurar los recursos: sustituir el contenido de `UPLOAD_DIR` por el directorio `uploads/` del backup.
4. Verificar la integridad: `node -e "const D=require('better-sqlite3'); const db=new D(process.env.DATABASE_PATH,{readonly:true}); console.log(db.pragma('integrity_check',{simple:true})); db.close()"` debe imprimir `ok`.
5. Arrancar la aplicación: las migraciones son idempotentes y se aplican de forma controlada al iniciar.

El procedimiento se ha probado: el backup conserva usuarios, documentos y recursos, y la base restaurada supera `integrity_check`.

## Integración continua

Flujo implementado con **GitHub Actions** (`.github/workflows/ci.yml`), sin publicación ni despliegue automático a producción sin estrategia aprobada:

1. Configuración de pnpm.
2. Instalación reproducible desde `pnpm-lock.yaml`.
3. Lint y comprobación de formato.
4. Verificación de tipos.
5. `astro check`.
6. Pruebas unitarias y de integración.
7. Compilación.
8. Auditoría de dependencias (`pnpm audit --audit-level=high`).

No se despliegan artefactos automáticamente. Las pruebas E2E (Playwright) se incorporarán en un job separado cuando se aprovisionen los navegadores.

## Producción

- **HTTPS obligatorio.**
- Cabeceras de seguridad y CSP según `docs/security/overview.md`.
- Variables de entorno validadas al arrancar; los secretos se inyectan desde el entorno, nunca desde el repositorio.
- Errores sin stack traces en producción.
- Logs estructurados sin contenido privado, contraseñas ni tokens.
- Monitorización y health checks básicos proporcionados al alcance del proyecto.

## Riesgos

- SQLite limita el escalado horizontal; la migración a PostgreSQL está prevista pero no implementada.
- La falta de credenciales OAuth/SMTP bloquea la validación completa de la autenticación.
- Un procedimiento de backup no probado no debe considerarse válido.

## Referencias

- [ADR-003: Better Auth](../decisions/ADR-003-better-auth-authentication.md)
- [ADR-004: Persistencia](../decisions/ADR-004-sqlite-persistence.md)
- [ADR-009: pnpm](../decisions/ADR-009-pnpm-as-package-manager.md)
- [Modelo de datos y backups](../database/schema.md)
- [Estrategia de pruebas](../testing/strategy.md)
