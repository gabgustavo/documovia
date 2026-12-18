# ADR-004: Persistencia con SQLite, better-sqlite3 y Drizzle

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de Base de Datos

## Contexto

La primera versión de Documovia requiere persistencia local con integridad referencial, transacciones, migraciones versionadas, aislamiento entre usuarios y una ruta de migración futura a PostgreSQL. La arquitectura debe abstraer el mecanismo de persistencia.

## Problema

Elegir el motor, el driver y la capa de acceso a datos, definir la estrategia de identificadores públicos y establecer un procedimiento de copia de seguridad consistente con SQLite.

## Alternativas

- **SQLite + better-sqlite3 13.2.0 + Drizzle ORM 0.45.4 + Drizzle Kit 0.31.11**: driver sincrónico maduro, ORM con migraciones tipadas.
- **node:sqlite**: módulo nativo en estado 1.2 (release candidate); descartado por estabilidad insuficiente para producción.
- **PostgreSQL desde el inicio**: mayor infraestructura operativa de la necesaria en el MVP.

## Decisión

Adoptar **SQLite** con **better-sqlite3 13.2.0**, **Drizzle ORM 0.45.4** y **Drizzle Kit 0.31.11**. Requisitos y decisiones asociadas:

- SQLite **>= 3.51.3** (corrige un error relacionado con el reinicio de WAL).
- Modo **WAL** y `foreign_keys=ON`.
- **Migraciones versionadas** con Drizzle Kit.
- Identificadores públicos **UUID v4** almacenados como `TEXT` con restricción `UNIQUE`.
- Clave interna `INTEGER` para uso interno, **nunca expuesta públicamente**.
- Backups mediante `sqlite.backup()` / `VACUUM INTO`; **nunca** copia en caliente del archivo activo.

## Justificación

better-sqlite3 ofrece un driver estable y sincrónico adecuado para un monolito modular sobre Node. Drizzle aporta tipado estricto y migraciones versionadas sin la sobrecarga de un ORM completo. Los UUID v4 cumplen el requisito de identificadores públicos no secuenciales, y la clave interna separada evita exponer estructura interna. El uso de API de backup de SQLite garantiza copias consistentes con el modo WAL. node:sqlite se descarta por su estado de release candidate.

## Consecuencias

- Capa de repositorios aislada del resto de capas; el resto de la aplicación no depende de Drizzle directamente.
- Toda consulta se parametriza; se habilitan `foreign_keys` en cada conexión.
- Índices sobre `uuid`, claves foráneas y columnas de búsqueda/ordenación.
- Procedimiento de backup y restauración documentado en `docs/database/schema.md`.

## Riesgos

- SQLite no es adecuado para múltiples instancias escribiendo concurrentemente sobre un sistema de archivos compartido; la escalabilidad horizontal requiere migrar a PostgreSQL.
- Los UUID como `TEXT` tienen impacto de almacenamiento e indexación frente a enteros; se compensa con la clave interna para uso interno.
- La versión mínima de SQLite debe verificarse en todos los entornos (desarrollo, CI, contenedor).

## Referencias

- SQLite: https://www.sqlite.org
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- Drizzle ORM: https://orm.drizzle.team
- Node crypto `randomUUID`: https://nodejs.org/api/crypto.html
- Historial de decisiones: [índice de ADR](README.md)
