# Hoja de ruta

> Este registro describe el **plan aprobado** y su estado de implementación a 2026-12-19. Las Fases 0 a 5 están implementadas; queda pendiente la publicación (Fase 6).

## Estado general

| Fase | Nombre                        | Estado     |
| ---- | ----------------------------- | ---------- |
| 0    | Investigación y planificación | Completada |
| 1    | Fundamentos                   | Completada |
| 2    | Administrador de documentos   | Completada |
| 3    | Editor enriquecido            | Completada |
| 4    | Importación y exportación     | Completada |
| 5    | Visualizador y PWA            | Completada |
| 6    | Calidad y publicación         | En curso   |

Los pormenores de la Fase 1 están en `docs/planning/TASKS.md`. El estado operativo, bloqueos y riesgos están en `docs/planning/STATUS.md`.

---

## Fase 0 — Investigación y planificación — Completada

**Objetivo:** analizar requisitos, evaluar alternativas, fijar arquitectura y aprobar decisiones antes de implementar.

**Tareas realizadas:**

- Análisis crítico de requisitos y riesgos del AGENTS.md.
- Comparación de frameworks: Astro, SvelteKit, Nuxt y vanilla+Node.
- Comparación de editores: Tiptap, CKEditor 5, TinyMCE, Lexical y ProseMirror, con evaluación de licencias.
- Evaluación de autenticación, persistencia, importación y exportación, generación de PDF y PWA.
- Registro de diez decisiones aprobadas (ADR-001 a ADR-010).

**Dependencias:** ninguna.

**Agente responsable:** Arquitectura, con aprobación del propietario.

**Criterios de aceptación:** decisiones aprobadas y documentadas en ADR; alcance del MVP definido; roadmap y registro de progreso creados. **Verificado.**

**Entregables:** `docs/decisions/`, `docs/planning/`.

---

## Fase 1 — Fundamentos — Completada

**Objetivo:** inicializar el proyecto, configurar herramientas, arquitectura, persistencia, autenticación, autorización, seguridad, sistema de diseño, PWA, borradores offline e integración continua.

**Dependencias:** Fase 0.

**Agente responsable:** Arquitectura, Backend, Base de Datos, Seguridad, Frontend, UI/UX, PWA, DevOps.

**Tareas:** F1-01 a F1-14 en `docs/planning/TASKS.md`.

**Criterios de aceptación:**

- Proyecto Astro con TypeScript estricto y pnpm inicializado.
- Capas y pipeline de renderizado definidos.
- SQLite con migraciones, WAL, UUID v4 y backups consistentes.
- Better Auth con Argon2id, OAuth, sesiones y cookies seguras.
- Autorización por propiedad centralizada con respuesta 404.
- Saneamiento y cabeceras de seguridad configurados.
- PWA con precaché restringido al shell.
- Borradores IndexedDB por cuenta con resolución por duplicado.
- CI sin despliegue automático.
- PoCs de alto riesgo ejecutadas o documentadas como bloqueadas.

**Estado:** completada. Quedan diferidos dos elementos: la validación OAuth/SMTP extremo a extremo (credenciales externas pendientes) y la edición offline F1-11 (aplazada por complejidad; no bloquea el MVP).

---

## Fase 2 — Administrador de documentos — Completada

**Objetivo:** CRUD de documentos, vistas de tabla y cuadrícula, miniaturas, búsqueda, ordenamiento y preferencias persistentes.

**Dependencias:** Fase 1.

**Agente responsable:** Frontend, Backend, UI/UX, Base de Datos.

**Criterios de aceptación:**

- Crear, editar, renombrar, duplicar y eliminar con confirmación.
- Vista de tabla con nombre, fechas y acciones; vista de cuadrícula con miniaturas reales.
- Miniaturas generadas sin renderizar múltiples editores y protegidas por autorización.
- Buscar y ordenar; preferencias conservadas entre sesiones.
- Usuario ajeno no puede listar ni operar documentos privados.

**Estado:** completada. Crear, listar, renombrar, duplicar y eliminar (con confirmación y eliminación masiva), vistas de tabla y cuadrícula, búsqueda y ordenamiento implementados y verificados.

---

## Fase 3 — Editor enriquecido — Completada

**Objetivo:** integrar Tiptap y cubrir los formatos obligatorios, tablas, imágenes, firmas manuscritas y guardado.

**Dependencias:** Fase 2, Fase 1 (JSON canónico y StorageProvider).

**Agente responsable:** Editor, Frontend, UI/UX.

**Criterios de aceptación:**

- Encabezados H1–H6 y formatos de texto, alineación, listas, sangrías, interlineado, enlaces, citas y separadores.
- Tablas con inserción y eliminación de filas y columnas.
- Imágenes con redimensionamiento, alineación y texto alternativo.
- Firma manuscrita con Canvas y Pointer Events, transparencia conservada.
- Guardado manual y automático con indicador de estado; sin pérdida de información.
- Barra de herramientas accesible y adaptable a móvil.

**Estado:** completada. Tiptap integrado con formatos, encabezados H1–H6, tablas (selector, filas/columnas), imágenes, firmas manuscritas, emojis, formas con texto, gestión de título, barra de herramientas sticky y guardado manual/automático.

---

## Fase 4 — Importación y exportación — Completada

**Objetivo:** definir el formato versionado, exportar HTML autónomo, importar con saneamiento y generar PDF.

**Dependencias:** Fase 3.

**Agente responsable:** Documentos, Seguridad, Backend.

**Criterios de aceptación:**

- Un único `.html` con CSS embebido, recursos en data URIs, sin scripts y CSP vía meta.
- Funciona sin conexión y sin Documovia.
- Importación segura: listas permitidas, validación de estilos y protocolos, sin ejecución de scripts.
- Documento importado con nuevo UUID, nuevo propietario y fechas; sin sobrescritura.
- PDF A4/Carta, texto seleccionable, contexto sin JS/red, timeout y concurrencia limitados.
- Ciclo Creación → Exportación → Importación → Edición → Exportación verificado, incluidas firmas.

**Estado:** completada. Exportación HTML autónoma (CSS embebido, recursos en data URI, CSP vía `meta`, JSON canónico inerte para reimportación), exportación PDF (Playwright sin JS/red, texto seleccionable, concurrencia 2 y timeouts) e importación HTML (sanitización, nuevo UUID/propietario/fechas). Ciclo exportar→importar verificado con tests y prueba de humo de navegador.

---

## Fase 5 — Visualizador y PWA — Completada

**Objetivo:** lectura sin distracciones, temas y PWA instalable.

**Dependencias:** Fase 4.

**Agente responsable:** Frontend, PWA, UI/UX.

**Criterios de aceptación:**

- Visualizador sin barras de herramientas ni paneles; única navegación: flecha de regreso accesible.
- Diseño responsivo, ancho de lectura adecuado y tablas con desplazamiento local.
- Modos claro, oscuro y automático con preferencia persistente; el tema no altera el contenido.
- PWA instalable con manifest, iconos derivados del original y service worker.
- Sin caché de documentos privados ni respuestas autenticadas.

**Estado:** completada. Visualizador de solo lectura (`/documents/:id/preview`) con flecha de regreso accesible como única navegación, y PWA instalable con service worker propio (`buildSW`), precaché del shell y página offline. El service worker se registra, activa y controla la página; la navegación sin conexión muestra la página offline. No se cachean documentos privados ni respuestas autenticadas.

---

## Fase 6 — Calidad y publicación — En curso

**Objetivo:** pruebas integrales, auditoría, optimización, documentación, backups y preparación del repositorio público.

**Dependencias:** Fase 5.

**Agente responsable:** QA, Code Review, Seguridad, DevOps, Documentación.

**Criterios de aceptación:**

- 20 escenarios críticos del §23.1 verificados.
- Auditoría de seguridad y accesibilidad WCAG 2.2 AA.
- Backups restaurados y verificados.
- Documentación completa, commits coherentes y `main` estable.

**Estado:** en curso. Imagen Docker validada (build multi-etapa y arranque del contenedor con health check, migraciones y registro), backup validado (instantánea SQLite + recursos, integridad `ok`, restauración documentada), documentación actualizada (README, despliegue, base de datos, seguridad, arquitectura y pruebas), pruebas E2E con Playwright (registro, login, creación de documento, redirección) y pruebas de accesibilidad con axe-core (login, registro, inicio) incorporadas al pipeline de CI. Queda pendiente la validación del pipeline de GitHub Actions al publicar el repositorio.

---

## Funcionalidades posteriores (fuera del alcance del MVP)

Pasarelas de pago, suscripciones, planes premium, colaboración en tiempo real, compartición pública mediante enlaces, firma digital criptográfica, importación de PDF/DOCX, exportación DOCX, aplicaciones nativas e IA generativa. Requieren aprobación explícita del propietario.

## Referencias

- [Estado operativo](STATUS.md)
- [Tareas de la Fase 1](TASKS.md)
- [Decisiones aprobadas](../decisions/README.md)
- AGENTS.md, sección 28
