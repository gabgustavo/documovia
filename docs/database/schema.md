# Modelo de datos

> **Estado del proyecto:** el esquema está **implementado** con migraciones versionadas de Drizzle (`src/infrastructure/db/migrations/`). Las migraciones se aplican de forma idempotente al arrancar (`scripts/migrate.ts`).

La persistencia utiliza **SQLite** con **better-sqlite3 13.2.0**, **Drizzle ORM 0.45.4** y **Drizzle Kit 0.31.11** (ADR-004). La versión mínima exigida es **SQLite >= 3.51.3**.

## Convenciones generales

- Identificadores públicos: **UUID v4** generados con `crypto.randomUUID()`, almacenados como `TEXT` con `UNIQUE`.
- Clave interna: `INTEGER PRIMARY KEY`, **nunca expuesta** en rutas, respuestas ni HTML exportado.
- `foreign_keys = ON` en cada conexión.
- Modo **WAL** para concurrencia de lectura y escritura.
- Todas las consultas se parametrizan a través de Drizzle.
- Columnas de fecha en UTC.

## Entidades

### `user` (gestionada por Better Auth)

Tabla propiedad de **Better Auth 1.7.30** (ADR-003). Documovia **no redefine su esquema**: consume el usuario autenticado y usa su identificador como clave foránea. Las tablas de sesiones, cuentas y verificación también son gestionadas por Better Auth.

| Columna      | Tipo   | Descripción                                           |
| ------------ | ------ | ----------------------------------------------------- |
| `id`         | `TEXT` | Identificador del usuario, gestionado por Better Auth |
| `email`      | `TEXT` | Correo electrónico, único y verificado según el flujo |
| `name`       | `TEXT` | Nombre visible del usuario                            |
| `created_at` | `TEXT` | Fecha de creación                                     |

Las credenciales de contraseña se almacenan como hash **Argon2id** (`m=19456 KiB`, `t=2`, `p=1`, `nonce` de 16 bytes). Los tokens de proveedores OAuth se cifran en reposo y solo se guardan si son necesarios.

### `document`

| Columna                 | Tipo      | Restricción                                      | Descripción                                   |
| ----------------------- | --------- | ------------------------------------------------ | --------------------------------------------- |
| `id`                    | `INTEGER` | `PRIMARY KEY AUTOINCREMENT`                      | Clave interna, nunca expuesta                 |
| `public_uuid`           | `TEXT`    | `UNIQUE`, `NOT NULL`                             | Identificador público UUID v4                 |
| `owner_id`              | `TEXT`    | `FK -> user.id`, `NOT NULL`, `ON DELETE CASCADE` | Propietario del documento                     |
| `title`                 | `TEXT`    | `NOT NULL`                                       | Nombre del documento                          |
| `title_auto`            | `INTEGER` | `DEFAULT false`                                  | Si el título se generó automáticamente        |
| `content_json`          | `TEXT`    | `NOT NULL`                                       | JSON canónico serializado con `schemaVersion` |
| `schema_version`        | `INTEGER` | `DEFAULT 1`, `NOT NULL`                          | Versión del esquema documental                |
| `format_version`        | `INTEGER` | `DEFAULT 1`, `NOT NULL`                          | Versión del formato de intercambio            |
| `thumbnail_resource_id` | `INTEGER` | `FK -> resource.id`, `NULL`                      | Miniatura opcional derivada del contenido     |
| `created_at`            | `TEXT`    | `NOT NULL`                                       | Fecha de creación en UTC                      |
| `updated_at`            | `TEXT`    | `NOT NULL`                                       | Última modificación en UTC                    |
| `deleted_at`            | `TEXT`    | `NULL`                                           | Borrado lógico (papelera)                     |

### `resource`

Imágenes, firmas y miniaturas. El contenido se almacena de forma eficiente y se convierte a Base64 solo durante la exportación HTML (ADR-007). La interfaz `StorageProvider` abstrae si los bytes residen en base de datos o en el sistema de archivos.

| Columna       | Tipo      | Restricción                                      | Descripción                        |
| ------------- | --------- | ------------------------------------------------ | ---------------------------------- |
| `id`          | `INTEGER` | `PRIMARY KEY AUTOINCREMENT`                      | Clave interna, nunca expuesta      |
| `public_uuid` | `TEXT`    | `UNIQUE`, `NOT NULL`                             | Identificador público del recurso  |
| `owner_id`    | `TEXT`    | `FK -> user.id`, `NOT NULL`, `ON DELETE CASCADE` | Propietario del recurso            |
| `document_id` | `INTEGER` | `FK -> document.id`, `NULL`, `ON DELETE CASCADE` | Documento asociado                 |
| `kind`        | `TEXT`    | `NOT NULL`                                       | `image`, `signature` o `thumbnail` |
| `mime_type`   | `TEXT`    | `NOT NULL`                                       | Tipo MIME validado                 |
| `width`       | `INTEGER` | `NULL`                                           | Ancho en píxeles (imágenes)        |
| `height`      | `INTEGER` | `NULL`                                           | Alto en píxeles (imágenes)         |
| `byte_size`   | `INTEGER` | `NOT NULL`                                       | Tamaño en bytes                    |
| `storage_key` | `TEXT`    | `NOT NULL`                                       | Clave opaca para `StorageProvider` |
| `created_at`  | `TEXT`    | `NOT NULL`                                       | Fecha de creación en UTC           |

### `schema_migrations`

Tabla de control de migraciones versionadas gestionada por Drizzle Kit.

| Columna      | Tipo      | Descripción                        |
| ------------ | --------- | ---------------------------------- |
| `id`         | `INTEGER` | Clave interna                      |
| `version`    | `TEXT`    | Versión de la migración (única)    |
| `applied_at` | `TEXT`    | Fecha de aplicación en UTC         |

## Índices

- `document(public_uuid)` — única (`document_public_uuid_idx`).
- `document(owner_id, updated_at, deleted_at)` — listado y ordenamiento por modificación del usuario (`document_owner_updated_idx`).
- `resource(public_uuid)` — única (`resource_public_uuid_idx`).
- `resource(owner_id)` — recursos por propietario (`resource_owner_idx`).
- `resource(document_id)` — recursos por documento (`resource_document_idx`).
- Índices de las tablas de Better Auth (`user.email`, `session.token`, `session.user_id`, `account.user_id`, `verification.identifier`, `rate_limit.key`).

## Integridad y autorización

- Las claves foráneas garantizan que todo documento y recurso pertenezca a un usuario existente.
- `ON DELETE CASCADE` evita huérfanos al eliminar una cuenta o un documento.
- La autorización **no** se delega a la base de datos ni al UUID: cada caso de uso verifica autenticación, existencia y propiedad antes de operar.
- Ante un recurso inexistente o no accesible se responde **404** para no revelar su existencia.

## Configuración de conexión

- `journal_mode = WAL`
- `foreign_keys = ON`
- `busy_timeout` configurado según el entorno.
- Una única instancia de escritura; no se asume escritura concurrente desde múltiples contenedores sobre un sistema de archivos compartido.

## Copias de seguridad y restauración

- Las copias se realizan con la API consistente de SQLite: `sqlite.backup()`.
- **Nunca** se copia el archivo de base de datos en caliente: en modo WAL podría capturarse un estado inconsistente.
- El backup incluye la base de datos y los recursos gestionados por `StorageProvider`.
- El script `scripts/backup.ts` (o `pnpm db:backup`) genera un directorio con la base en modo `DELETE` (archivo único) y una copia de `uploads/`, con permisos privados y comprobación de integridad.
- El procedimiento de restauración está documentado en `docs/deployment/overview.md` y se ha verificado con una prueba de integridad.
- La recuperación ante fallos se apoya en migraciones versionadas y backups verificados.

## Riesgos

- Los UUID `TEXT` ocupan más espacio e indexan distinto que los enteros; se usan claves internas para operaciones internas.
- SQLite limita la escalabilidad horizontal; la migración a PostgreSQL está prevista pero no implementada.
- La versión de SQLite debe comprobarse en desarrollo, CI y contenedor.

## Referencias

- [ADR-004: Persistencia con SQLite](../decisions/ADR-004-sqlite-persistence.md)
- [ADR-003: Better Auth](../decisions/ADR-003-better-auth-authentication.md)
- [Formato documental](../specifications/document-format.md)
- SQLite backup: https://www.sqlite.org/backup.html
- SQLite WAL: https://www.sqlite.org/wal.html
