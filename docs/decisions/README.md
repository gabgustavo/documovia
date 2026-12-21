# Registro de decisiones arquitectónicas (ADR)

Este directorio contiene las decisiones arquitectónicas aprobadas para Documovia. Cada ADR se registra en un archivo independiente y no se modifica silenciosamente: una decisión que sustituye a otra debe documentarse en un ADR nuevo que haga referencia al anterior.

Todas las decisiones listadas fueron aprobadas por el propietario tras la Fase 0, con fecha 2026-12-18 y estado **Aceptada**.

## Formato

Cada ADR incluye: título, fecha, estado, contexto, problema, alternativas, decisión, justificación, consecuencias, riesgos y referencias.

## Índice

| ADR                                                  | Decisión                                                                                  | Estado   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------- |
| [ADR-001](ADR-001-astro-as-main-framework.md)        | Astro 7.5.x como framework principal, SSR bajo demanda, TypeScript estricto y Vite ^8.4.2 | Aceptada |
| [ADR-002](ADR-002-tiptap-rich-text-editor.md)        | Tiptap 3 (MIT), JSON canónico propio versionado y firma manuscrita con Canvas             | Aceptada |
| [ADR-003](ADR-003-better-auth-authentication.md)     | Better Auth 1.7.30 (MIT), Argon2id nativo, OAuth y sesiones en base de datos              | Aceptada |
| [ADR-004](ADR-004-sqlite-persistence.md)             | SQLite con better-sqlite3, Drizzle, UUID v4 y backups consistentes                        | Aceptada |
| [ADR-005](ADR-005-pwa-with-vite-pwa-astro.md)        | PWA con @vite-pwa/astro, precaché solo del shell                                          | Aceptada |
| [ADR-006](ADR-006-offline-editing-in-mvp.md)         | Edición offline en el MVP con IndexedDB y resolución por duplicado                        | Aceptada |
| [ADR-007](ADR-007-standalone-html-and-pdf-export.md) | Exportación HTML autónoma y PDF con Playwright                                            | Aceptada |
| [ADR-008](ADR-008-proprietary-license.md)            | Licencia propietaria existente conservada sin modificaciones                              | Aceptada |
| [ADR-009](ADR-009-pnpm-as-package-manager.md)        | pnpm como gestor único con pnpm-lock.yaml                                                 | Aceptada |
| [ADR-010](ADR-010-modular-monolith-architecture.md)  | Monolito modular por capas, pipeline único y StorageProvider                              | Aceptada |
| [ADR-011](ADR-011-sqlite-fts5-full-text-search.md)   | Búsqueda de texto completo con SQLite FTS5 tras la interfaz `SearchIndex`                 | Aceptada |

## Decisiones pendientes

No hay decisiones arquitectónicas pendientes de aprobación en este momento. Los bloqueos operativos (credenciales OAuth y SMTP) se registran en `docs/planning/STATUS.md`, no aquí.
