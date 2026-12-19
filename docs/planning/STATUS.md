# Estado del proyecto

> **Fecha de la actualización:** 2026-12-18.
> Este archivo contiene solo estado agregado. El detalle de fases está en `ROADMAP.md` y el detalle de tareas de la Fase 1 en `TASKS.md`. Para actualizar el progreso, modifica `TASKS.md`/`ROADMAP.md` y refleja aquí únicamente el resumen, los bloqueos y los riesgos.

## Fase actual

**Fase 5 — Visualizador y PWA**, en implementación.

Las Fases 0 a 4 están completadas. La aplicación ya permite autenticarse, administrar documentos privados (tabla/cuadrícula, búsqueda, ordenamiento, eliminación masiva), editar con Tiptap (formatos, tablas, imágenes, firmas manuscritas, formas, título, guardado manual/automático), exportar HTML autónomo, exportar PDF e importar HTML con saneamiento. El **visualizador de solo lectura** (`/documents/:id/preview`) está implementado; la **PWA** está configurada (manifest, iconos, service worker) pero el service worker falla al evaluarse (ver Riesgos).

## Decisiones aprobadas

Diez decisiones arquitectónicas aprobadas por el propietario el 2026-12-18, con estado **Aceptada**:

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

Detalle completo en `docs/decisions/README.md`. Runtime Node fijado a **>=24.7.0** (Argon2id nativo). No hay decisiones arquitectónicas pendientes de aprobación.

## Progreso

| Fase                              | Estado     |
| --------------------------------- | ---------- |
| 0 — Investigación y planificación | Completada |
| 1 — Fundamentos                   | Completada |
| 2 — Administrador de documentos   | Completada |
| 3 — Editor enriquecido            | Completada |
| 4 — Importación y exportación     | Completada |
| 5 — Visualizador y PWA            | Pendiente  |
| 6 — Calidad y publicación         | Pendiente  |

Notas: la Fase 1 conserva dos elementos diferidos — validación OAuth/SMTP extremo a extremo (falta de credenciales externas) y edición offline (F1-11, aplazada por complejidad; no bloquea el MVP en línea). Ver `TASKS.md`.

## Bloqueos

- **Credenciales OAuth pendientes:** Google, Facebook y Microsoft Entra ID. Sin ellas no puede validarse el flujo OAuth extremo a extremo. Afecta a F1-06.
- **Credenciales SMTP pendientes:** necesarias para verificación de correo y recuperación de contraseña. Afecta a F1-06.
- Ningún otro bloqueo registrado. Las credenciales deben inyectarse por variables de entorno y nunca versionarse.

## Riesgos

- La imagen Docker (Node 26) y el CI no se han ejecutado aún end-to-end; deben validarse con `docker build` y el pipeline de GitHub.
- La edición offline (F1-11) sigue pendiente; IndexedDB no es almacenamiento seguro y exigirá particionamiento por cuenta y limpieza al logout cuando se implemente.
- El PDF se genera con Playwright/Chromium: consume memoria; se ha acotado con un límite de concurrencia (2) y timeouts, pero deben dimensionarse los costos operativos para el despliegue.
- SQLite no admite múltiples instancias escribiendo sobre un sistema de archivos compartido; la escalabilidad horizontal exigirá migrar a PostgreSQL (no en el MVP).
- Los archivos HTML y PDF exportados quedan fuera de los controles de Documovia tras su descarga: limitación del formato, no corregible.
- Licencia propietaria: contribuciones externas y comercialización futura requieren decisiones explícitas del propietario.

## Último commit

- `bd8a601` — `feat(export): harden standalone HTML and PDF rendering` (HEAD).
- Fase 4 completada: **exportación HTML autónoma** (CSS embebido, imágenes/firmas en data URI, CSP vía `meta`, JSON canónico inerte para reimportación), **exportación PDF** (Playwright sin JS/red, A4/Carta, texto seleccionable, concurrencia y timeout acotados) e **importación HTML** (sanitización DOMPurify+jsdom, nuevo UUID/propietario/fechas, ciclo exportar→importar verificado). 42 tests y validaciones locales en verde.

## Próximos pasos

1. Fase 5: visualizador de lectura sin distracciones (`/documents/:id/preview`) con flecha de regreso accesible como única navegación.
2. Fase 5: confirmar el alcance offline aprobado (edición offline / sincronización) o aplazarlo con justificación.
3. Completar F1-06 (OAuth/SMTP) cuando el propietario entregue credenciales.
4. Fase 6: auditoría de seguridad/calidad, validación de `docker build` y CI, backups y preparación del repositorio público.

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Tareas de la Fase 1](TASKS.md)
- [Decisiones aprobadas](../decisions/README.md)
- [Formato documental](../specifications/document-format.md)
- [Estrategia de pruebas](../testing/strategy.md)
