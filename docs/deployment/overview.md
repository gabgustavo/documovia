# Despliegue y operaciones

> **Estado del proyecto:** la estrategia está **diseñada y aprobada**, pero **no implementada**. No hay Dockerfile, flujo de CI ni despliegue en esta entrega.

## Requisitos

- **Node >= 22.23.4** (necesario para `crypto.argon2` nativo, ADR-003).
- **pnpm** como gestor único, con lockfile reproducible (ADR-009).
- **SQLite >= 3.51.3** (ADR-004).
- Credenciales OAuth (Google, Facebook, Microsoft Entra ID) y SMTP pendientes; ver `docs/planning/STATUS.md`.

## Contenedores

Estrategia prevista:

- **Docker multi-etapa** para separar dependencias de construcción y de producción.
- Imagen base mantenida y ejecución del proceso **como usuario no root**.
- Reducir dependencias de producción; no incluir secretos en la imagen.
- **Health check** que verifique el arranque y la conexión a la base de datos.
- Manejo correcto de señales de terminación.
- Sin privilegios innecesarios.
- Puertos documentados en la documentación de despliegue.

## Persistencia

- La base de datos SQLite se almacena en un **volumen persistente**.
- Los recursos gestionados por `StorageProvider` residen en volúmenes persistentes o en almacenamiento externo, nunca en capas efímeras del contenedor.
- Las **migraciones se ejecutan de forma controlada** al arrancar o como paso explícito, nunca de manera ambigua.
- Permisos de archivos apropiados para el usuario no root.
- No se asume que múltiples instancias pueden escribir con seguridad sobre un sistema de archivos compartido: esa limitación de SQLite determina la estrategia de escalado.

## Backups y restauración

- Copias con la API consistente de SQLite: `sqlite.backup()` o `VACUUM INTO`. **Prohibida** la copia en caliente del archivo activo.
- El backup incluye la base de datos y los recursos gráficos.
- La restauración se realiza en un entorno controlado y se verifica con una comprobación de integridad.
- El procedimiento debe documentarse y probarse antes de considerar completa la Fase 6.

## Integración continua

Flujo previsto con **GitHub Actions**, sin publicación ni despliegue automático a producción sin estrategia aprobada:

1. Configuración de pnpm.
2. Instalación reproducible desde `pnpm-lock.yaml`.
3. Lint y comprobación de formato.
4. Verificación de tipos.
5. Pruebas unitarias, de integración y E2E.
6. Compilación.
7. Auditoría de dependencias cuando corresponda.

No se despliegan artefactos automáticamente.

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
