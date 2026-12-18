# Modelo de datos

> **Estado del proyecto:** el esquema está **diseñado y aprobado**, pero **no implementado**. No existen migraciones ni base de datos en esta entrega.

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
| `id`                    | `INTEGER` | `PRIMARY KEY`                                    | Clave interna, nunca expuesta                 |
| `uuid`                  | `TEXT`    | `UNIQUE`, `NOT NULL`                             | Identificador público UUID v4                 |
| `owner_id`              | `TEXT`    | `FK -> user.id`, `NOT NULL`, `ON DELETE CASCADE` | Propietario del documento                     |
| `title`                 | `TEXT`    | `NOT NULL`                                       | Nombre del documento                          |
| `content`               | `TEXT`    | `NOT NULL`                                       | JSON canónico serializado con `schemaVersion` |
| `schema_version`        | `INTEGER` | `NOT NULL`                                       | Versión del esquema documental                |
| `thumbnail_resource_id` | `INTEGER` | `FK -> resource.id`, `NULL`                      | Miniatura opcional derivada del contenido     |
| `created_at`            | `TEXT`    | `NOT NULL`                                       | Fecha de creación en UTC                      |
| `updated_at`            | `TEXT`    | `NOT NULL`                                       | Última modificación en UTC                    |

### `resource`

Imágenes, firmas y miniaturas. El contenido se almacena de forma eficiente y se convierte a Base64 solo durante la exportación HTML (ADR-007). La interfaz `StorageProvider` abstrae si los bytes residen en base de datos o en el sistema de archivos.

| Columna       | Tipo      | Restricción                                      | Descripción                        |
| ------------- | --------- | ------------------------------------------------ | ---------------------------------- |
| `id`          | `INTEGER` | `PRIMARY KEY`                                    | Clave interna, nunca expuesta      |
| `uuid`        | `TEXT`    | `UNIQUE`, `NOT NULL`                             | Identificador público del recurso  |
| `owner_id`    | `TEXT`    | `FK -> user.id`, `NOT NULL`, `ON DELETE CASCADE` | Propietario del recurso            |
| `document_id` | `INTEGER` | `FK -> document.id`, `NULL`, `ON DELETE CASCADE` | Documento asociado                 |
| `kind`        | `TEXT`    | `NOT NULL`                                       | `image`, `signature` o `thumbnail` |
| `mime_type`   | `TEXT`    | `NOT NULL`                                       | Tipo MIME validado                 |
| `storage_key` | `TEXT`    | `NOT NULL`                                       | Clave opaca para `StorageProvider` |
| `created_at`  | `TEXT`    | `NOT NULL`                                       | Fecha de creación en UTC           |

### `schema_migrations`

Tabla de control de migraciones versionadas gestionada por Drizzle Kit.

| Columna      | Tipo      | Descripción                        |
| ------------ | --------- | ---------------------------------- |
| `id`         | `INTEGER` | Versión de la migración            |
| `name`       | `TEXT`    | Nombre descriptivo de la migración |
| `applied_at` | `TEXT`    | Fecha de aplicación en UTC         |

## Índices previstos

- `document(uuid)` — única, ya implícita por `UNIQUE`.
- `document(owner_id, updated_at)` — listado y ordenamiento por modificación del usuario.
- `document(owner_id, title)` — búsqueda y ordenamiento por nombre.
- `resource(uuid)` — única.
- `resource(owner_id, document_id)` — recursos por documento y propietario.
- `resource(document_id, kind)` — miniaturas y recursos asociados.
- Índices de las tablas de Better Auth según sus requerimientos.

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

- Las copias se realizan con la API consistente de SQLite: `sqlite.backup()` o `VACUUM INTO`.
- **Nunca** se copia el archivo de base de datos en caliente: en modo WAL podría capturarse un estado inconsistente.
- El backup incluye la base de datos y los recursos gestionados por `StorageProvider`.
- La restauración se documentará junto con el procedimiento de despliegue en `docs/deployment/overview.md` y debe verificarse con una prueba de integridad.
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
