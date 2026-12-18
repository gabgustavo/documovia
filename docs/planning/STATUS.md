# Estado del proyecto

> **Fecha de la actualización:** 2026-12-18.
> Este archivo contiene solo estado agregado. El detalle de fases está en `ROADMAP.md` y el detalle de tareas y sus estados en `TASKS.md`. Para actualizar el progreso, modifica el estado de la tarea en `TASKS.md` y refleja aquí únicamente el resumen, los bloqueos y los riesgos.

## Fase actual

**Fase 1 — Fundamentos**, en implementación.

La Fase 0 (investigación y planificación) está completada y aprobada por el propietario con cambios. La Fase 1 tiene la base del proyecto, herramientas de calidad, base de datos, UUID/repositorios, autenticación por correo/contraseña, autorización por propiedad, sistema de diseño, PWA, `StorageProvider` y CI implementadas; el proyecto compila y las validaciones locales están en verde.

## Decisiones aprobadas

Diez decisiones arquitectónicas aprobadas por el propietario el 2026-12-18, con estado **Aceptada**, más los cambios confirmados en los commits:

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

| Fase                              | Estado            |
| --------------------------------- | ----------------- |
| 0 — Investigación y planificación | Completada        |
| 1 — Fundamentos                   | En implementación |
| 2 — Administrador de documentos   | Completada        |
| 3 — Editor enriquecido            | En implementación |
| 4 — Importación y exportación     | Pendiente         |
| 5 — Visualizador y PWA            | Pendiente         |
| 6 — Calidad y publicación         | Pendiente         |

Estado de tareas: 11 `done`, 2 `in_progress` (F1-06, F1-14), 1 `pending` (F1-11). Ver `TASKS.md`.

## Bloqueos

- **Credenciales OAuth pendientes:** Google, Facebook y Microsoft Entra ID. Sin ellas no puede validarse el flujo OAuth extremo a extremo. Afecta a F1-06.
- **Credenciales SMTP pendientes:** necesarias para verificación de correo y recuperación de contraseña. Afecta a F1-06.
- Ningún otro bloqueo registrado. Las credenciales deben inyectarse por variables de entorno y nunca versionarse.

## Riesgos

- La imagen Docker (Node 26) y el CI no se han ejecutado aún end-to-end; deben validarse con `docker build` y el pipeline de GitHub.
- Pruebas de concepto de alto riesgo pendientes (F1-14): fidelidad PDF, round-trip Tiptap↔JSON canónico, PWA offline y exportación HTML sin red.
- SQLite no admite múltiples instancias escribiendo sobre un sistema de archivos compartido; la escalabilidad horizontal exigirá migrar a PostgreSQL (no en el MVP).
- IndexedDB no es almacenamiento seguro: requiere particionamiento por cuenta y limpieza al logout.
- Los archivos HTML y PDF exportados quedan fuera de los controles de Documovia tras su descarga: limitación del formato, no corregible.
- Licencia propietaria: contribuciones externas y comercialización futura requieren decisiones explícitas del propietario.

## Último commit

- `81365d7` — `security: use Astro CSP with per-page hashes and inline styles` (HEAD).
- Fase 3 completada: editor Tiptap con formatos, firmas manuscritas, imágenes, guardado manual/automático; **gestión de título** (editable en editor, auto-generado desde el contenido, modal de renombrar/eliminar), **barra de herramientas sticky** y **edición completa de tablas** (insertar con selector, filas/columnas, combinar/dividir, encabezado, ancho de columnas, eliminar). CSP migrada al soporte nativo de Astro. 31 tests y validaciones locales en verde.

## Próximos pasos

1. Completar F1-06 (OAuth/SMTP) cuando el propietario entregue credenciales.
2. Terminar F1-08 (cabeceras de seguridad, CSP y saneamiento con DOMPurify).
3. Ejecutar F1-11 (edición offline) y F1-14 (PoC de alto riesgo).
4. Validar `docker build` y arrancar la Fase 2 (administrador de documentos).

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Tareas](TASKS.md)
- [Decisiones aprobadas](../decisions/README.md)
- [Estrategia de pruebas](../testing/strategy.md)
