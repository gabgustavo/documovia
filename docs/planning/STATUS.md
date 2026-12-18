# Estado del proyecto

> **Fecha de la entrega:** 2026-12-18.
> Este archivo contiene solo estado agregado. El detalle de fases está en `ROADMAP.md` y el detalle de tareas y sus estados en `TASKS.md`. Para actualizar el progreso, modifica el estado de la tarea en `TASKS.md` y refleja aquí únicamente el resumen, los bloqueos y los riesgos.

## Fase actual

**Fase 1 — Fundamentos**, en progreso.

La Fase 0 (investigación y planificación) está completada. La Fase 1 tiene la planificación completada y la implementación **no iniciada**: el repositorio aún no contiene código de aplicación.

## Decisiones aprobadas

Diez decisiones arquitectónicas aprobadas por el propietario el 2026-12-18, con estado **Aceptada**:

| ADR     | Resumen                                                          |
| ------- | ---------------------------------------------------------------- |
| ADR-001 | Astro 7.5.x, SSR bajo demanda, TypeScript estricto, Vite ^8.4.2  |
| ADR-002 | Tiptap 3 (MIT), JSON canónico versionado, firma con Canvas       |
| ADR-003 | Better Auth 1.7.30, Argon2id nativo, OAuth, sesiones en BD       |
| ADR-004 | SQLite + better-sqlite3 + Drizzle, UUID v4, backups consistentes |
| ADR-005 | PWA con @vite-pwa/astro, precaché solo del shell                 |
| ADR-006 | Edición offline en MVP con IndexedDB y resolución por duplicado  |
| ADR-007 | HTML autónomo y PDF con Playwright sin JS/red                    |
| ADR-008 | Licencia propietaria existente conservada sin cambios            |
| ADR-009 | pnpm como gestor único con pnpm-lock.yaml                        |
| ADR-010 | Monolito modular por capas y `StorageProvider`                   |

Detalle completo en `docs/decisions/README.md`. No hay decisiones arquitectónicas pendientes de aprobación.

## Progreso

| Fase                              | Estado                      |
| --------------------------------- | --------------------------- |
| 0 — Investigación y planificación | Completada                  |
| 1 — Fundamentos                   | En progreso (planificación) |
| 2 — Administrador de documentos   | Pendiente                   |
| 3 — Editor enriquecido            | Pendiente                   |
| 4 — Importación y exportación     | Pendiente                   |
| 5 — Visualizador y PWA            | Pendiente                   |
| 6 — Calidad y publicación         | Pendiente                   |

Tareas F1-01 a F1-14: todas `pending`. Ver `TASKS.md` para objetivos, dependencias, criterios de aceptación y entregables.

## Bloqueos

- **Credenciales OAuth pendientes:** Google, Facebook y Microsoft Entra ID. Sin ellas no puede validarse el flujo OAuth extremo a extremo. Afecta a F1-06.
- **Credenciales SMTP pendientes:** necesarias para verificación de correo y recuperación de contraseña. Afecta a F1-06.
- Ningún otro bloqueo registrado. Las credenciales deben inyectarse por variables de entorno y nunca versionarse.

## Riesgos

- Versiones de dependencias que evolucionan rápidamente (Astro, Tiptap, Better Auth): fijar y actualizar de forma controlada.
- Pruebas de concepto de alto riesgo aún no ejecutadas; el riesgo técnico permanece abierto hasta completar F1-14.
- SQLite no admite múltiples instancias escribiendo sobre un sistema de archivos compartido: la escalabilidad horizontal exige migrar a PostgreSQL, no implementada en el MVP.
- IndexedDB no es almacenamiento seguro: requiere particionamiento por cuenta y limpieza al logout.
- Los archivos HTML y PDF exportados quedan fuera de los controles de Documovia tras su descarga: limitación del formato, no corregible.
- Licencia propietaria: las contribuciones externas y la comercialización futura requieren decisiones explícitas del propietario.

## Último commit

- **Base verificada antes de esta entrega:** `f52f251` — `Update on Requirements and Brand`.
- El commit que incorpora esta documentación debe registrarse aquí una vez creado. Este archivo se actualiza en cada commit relevante, siguiendo el flujo descrito en `docs/development/conventions.md`.

## Próximos pasos

1. Ejecutar F1-01 (inicialización del proyecto) y F1-02 (herramientas de calidad).
2. Solicitar al propietario las credenciales OAuth y SMTP para desbloquear F1-06.
3. Ejecutar F1-14 (PoCs) en cuanto exista el esqueleto arquitectónico de F1-03.

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Tareas](TASKS.md)
- [Decisiones aprobadas](../decisions/README.md)
- [Estrategia de pruebas](../testing/strategy.md)
