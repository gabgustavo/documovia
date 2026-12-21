# Estado del proyecto

> **Fecha de la actualización:** 2026-12-21.
> Este archivo contiene solo estado agregado. El detalle de fases está en `ROADMAP.md` y el detalle de tareas de la Fase 1 en `TASKS.md`. Para actualizar el progreso, modifica `TASKS.md`/`ROADMAP.md` y refleja aquí únicamente el resumen, los bloqueos y los riesgos.

## Fase actual

**Fase 6 — Calidad y publicación**, en implementación.

Las Fases 0 a 5 están completadas. La aplicación ya permite autenticarse, administrar documentos privados (tabla/cuadrícula, búsqueda, ordenamiento, eliminación masiva), editar con Tiptap (formatos, tablas, imágenes, firmas manuscritas, formas, título, guardado manual/automático), exportar HTML autónomo, exportar PDF e importar HTML con saneamiento. El **visualizador de solo lectura** (`/documents/:id/preview`) y la **PWA instalable** (manifest, iconos, service worker con precaché del shell y página offline) están implementados y verificados.

## Decisiones aprobadas

Once decisiones arquitectónicas aprobadas por el propietario, con estado **Aceptada**:

| ADR     | Resumen                                                          |
| ------- | ---------------------------------------------------------------- |
| ADR-001 | Astro 7.5.x, SSR bajo demanda, TypeScript estricto, Vite ^8.4.2  |
| ADR-002 | Tiptap 3 (MIT), JSON canónico versionado, firma con Canvas       |
| ADR-003 | Better Auth 1.7.30, Argon2id nativo, OAuth, sesiones en BD       |
| ADR-004 | SQLite + better-sqlite3 + Drizzle, UUID v4, backups consistentes |
| ADR-005 | PWA con @vite-pwa/astro 2.0.5, precaché solo del shell           |
| ADR-006 | Edición offline en MVP con IndexedDB y resolución por duplicado  |
| ADR-007 | HTML autónomo y PDF con Playwright sin JS/red                    |
| ADR-008 | Licencia propietaria existente conservada sin cambios            |
| ADR-009 | pnpm como gestor único con pnpm-lock.yaml                        |
| ADR-010 | Monolito modular por capas y `StorageProvider`                   |
| ADR-011 | Búsqueda de texto completo con SQLite FTS5 tras `SearchIndex`    |

Detalle completo en `docs/decisions/README.md`. Runtime Node fijado a **>=24.7.0** (Argon2id nativo). No hay decisiones arquitectónicas pendientes de aprobación.

## Progreso

| Fase                              | Estado     |
| --------------------------------- | ---------- |
| 0 — Investigación y planificación | Completada |
| 1 — Fundamentos                   | Completada |
| 2 — Administrador de documentos   | Completada |
| 3 — Editor enriquecido            | Completada |
| 4 — Importación y exportación     | Completada |
| 5 — Visualizador y PWA            | Completada |
| 6 — Calidad y publicación         | En curso   |

Notas: la Fase 1 conserva dos elementos diferidos — validación OAuth extremo a extremo (requiere configurar la URI de redirección en las consolas de Google/Facebook y una cuenta real) y edición offline (F1-11, aplazada por complejidad; no bloquea el MVP en línea). El SMTP de Brevo ya está validado (envío de correo verificado). Ver `TASKS.md`.

## Bloqueos

- **Credenciales Microsoft Entra ID pendientes:** Google y Facebook ya tienen credenciales; Microsoft sigue sin ellas. Afecta a F1-06.
- **Validación OAuth extremo a extremo:** las URLs de autorización de Google y Facebook se generan correctamente, pero completar el flujo requiere configurar la URI de redirección (`{BETTER_AUTH_URL}/api/auth/callback/{provider}`) en las consolas de los proveedores y una cuenta real.
- Ningún otro bloqueo registrado. Las credenciales deben inyectarse por variables de entorno y nunca versionarse.

## Riesgos

- La imagen Docker se ha validado end-to-end (`docker build` y arranque del contenedor con health check, migraciones y registro de usuario). El pipeline de GitHub Actions está configurado pero no se ha ejecutado en GitHub; debe validarse al publicar el repositorio.
- La edición offline (F1-11) sigue pendiente; IndexedDB no es almacenamiento seguro y exigirá particionamiento por cuenta y limpieza al logout cuando se implemente.
- El PDF se genera con Playwright/Chromium: consume memoria; se ha acotado con un límite de concurrencia (2) y timeouts, pero deben dimensionarse los costos operativos para el despliegue.
- SQLite no admite múltiples instancias escribiendo sobre un sistema de archivos compartido; la escalabilidad horizontal exigirá migrar a PostgreSQL (no en el MVP).
- Los archivos HTML y PDF exportados quedan fuera de los controles de Documovia tras su descarga: limitación del formato, no corregible.
- Licencia propietaria: contribuciones externas y comercialización futura requieren decisiones explícitas del propietario.

## Último commit

- `7232c63` — `test(search): cover full-text search` (HEAD).
- **Búsqueda de texto completo** añadida (ADR-011): la lista de documentos busca por **título y contenido** con **SQLite FTS5** (tokenizador `unicode61 remove_diacritics 2`), insensible a mayúsculas y tildes, con **paginación** (20 por página) y **debounce** en el buscador. El índice se mantiene sincronizado al crear, editar, importar, duplicar y eliminar, y se reindexa al arrancar. La implementación queda aislada tras la interfaz `SearchIndex` para migrar a PostgreSQL/MariaDB.

## Próximos pasos

1. Fase 6: validar el pipeline de GitHub Actions al publicar el repositorio (no ejecutable localmente).
2. Completar F1-06: credenciales Microsoft Entra ID y validación OAuth extremo a extremo (configurar URI de redirección en Google/Facebook).
3. Confirmar el alcance offline aprobado (edición offline / sincronización) o aplazarlo con justificación.

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Tareas de la Fase 1](TASKS.md)
- [Decisiones aprobadas](../decisions/README.md)
- [Formato documental](../specifications/document-format.md)
- [Estrategia de pruebas](../testing/strategy.md)
