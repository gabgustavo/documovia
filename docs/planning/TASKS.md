# Tareas de la Fase 1 — Fundamentos

> **Estado general:** planificadas, **no implementadas**. El proyecto no contiene código de aplicación en esta entrega. Los estados se actualizan aquí; el progreso agregado y los bloqueos se registran en `STATUS.md`.

La Fase 1 incluye, además de los fundamentos listados en el AGENTS.md, la **edición offline** aprobada en ADR-006.

---

### F1-01 — Inicializar proyecto Astro con TypeScript estricto

- **Objetivo:** crear la base del proyecto con Astro 7.5.x, SSR bajo demanda, adapter `@astrojs/node`, TypeScript estricto, Vite ^8.4.2 y pnpm.
- **Dependencias:** Fase 0.
- **Alcance:** `package.json`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, estructura base de `src/`.
- **Archivos afectados:** raíz del repositorio y `src/`.
- **Restricciones:** añadir dependencias con pnpm (ADR-009); no modificar `AGENTS.md`, `LICENSE.md`, `logo.png`, `icon.png` ni `.gitignore`.
- **Criterios de aceptación:** `pnpm build` y `pnpm dev` funcionan; `tsconfig` en modo estricto; SSR bajo demanda configurado.
- **Pruebas:** compilación y arranque local.
- **Entregable:** proyecto base inicializado y commit `chore:`.
- **Estado:** `pending`.

### F1-02 — Configurar herramientas de calidad

- **Objetivo:** lint, formato, verificación de tipos y scripts unificados.
- **Dependencias:** F1-01.
- **Alcance:** ESLint, Prettier o equivalentes, scripts `lint`, `format:check`, `typecheck`, `test`, `build`.
- **Archivos afectados:** configuraciones de herramientas y `package.json`.
- **Restricciones:** un solo gestor de paquetes; sin desactivar reglas para ocultar errores.
- **Criterios de aceptación:** los comandos fallan ante errores reales y pasan con el código base limpio.
- **Pruebas:** ejecución de los scripts en local.
- **Entregable:** toolchain configurada y commit `chore:`.
- **Estado:** `pending`.

### F1-03 — Configurar arquitectura por capas y pipeline de renderizado

- **Objetivo:** implantar `presentation`, `application`, `domain`, `infrastructure`, reglas de dependencias y el pipeline único de renderizado (ADR-010).
- **Dependencias:** F1-01.
- **Alcance:** estructura de directorios, interfaces de repositorio y `StorageProvider`, estilos base del pipeline.
- **Archivos afectados:** `src/**`.
- **Restricciones:** el dominio no depende de frameworks ni de persistencia; sin abstracciones prematuras.
- **Criterios de aceptación:** el flujo de dependencias apunta al dominio; existe un único conjunto de reglas de presentación.
- **Pruebas:** verificación manual de importaciones y revisión de código.
- **Entregable:** esqueleto arquitectónico y commit `refactor:` o `feat:`.
- **Estado:** `pending`.

### F1-04 — Configurar base de datos y migraciones

- **Objetivo:** better-sqlite3 13.2.0, Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, SQLite >=3.51.3, WAL, `foreign_keys=ON` y migraciones versionadas (ADR-004).
- **Dependencias:** F1-03.
- **Alcance:** cliente de BD, configuración de conexión, migración inicial, tabla `schema_migrations`.
- **Archivos afectados:** `src/infrastructure/database/**`, `drizzle/`.
- **Restricciones:** consultas parametrizadas; backups con `sqlite.backup()`/`VACUUM INTO`, nunca copia en caliente.
- **Criterios de aceptación:** migraciones aplicadas en vacío y sobre BD existente; PRAGMAs verificados.
- **Pruebas:** integración con SQLite temporal; verificación de integridad.
- **Entregable:** persistencia configurada y commit `feat(db):`.
- **Estado:** `pending`.

### F1-05 — Implementar UUID v4 y repositorios

- **Objetivo:** generar UUID públicos con `crypto.randomUUID()`, restricción `UNIQUE`, clave interna `INTEGER` no expuesta y repositorios de documento y recurso (ADR-004).
- **Dependencias:** F1-04.
- **Alcance:** entidades `document`, `resource`, índices y repositorios.
- **Archivos afectados:** `src/domain/**`, `src/infrastructure/database/**`.
- **Restricciones:** prohibido `Math.random()`; ningún identificador consecutivo expuesto.
- **Criterios de aceptación:** UUID válidos, únicos e inmutables; clave interna ausente en respuestas.
- **Pruebas:** unicidad, validación de UUID y no secuencialidad.
- **Entregable:** repositorios y commit `feat(documents):`.
- **Estado:** `pending`.

### F1-06 — Implementar autenticación con Better Auth

- **Objetivo:** correo y contraseña con Argon2id, Google, Facebook y Microsoft Entra ID, sesiones en BD, verificación de correo, recuperación, rate limiting y cookies seguras (ADR-003).
- **Dependencias:** F1-04.
- **Alcance:** configuración de Better Auth 1.7.30, proveedores, hashing, sesiones y rutas de autenticación.
- **Archivos afectados:** `src/infrastructure/auth/**`, rutas de presentación.
- **Restricciones:** secretos por entorno; sin credenciales en repositorio; tokens cifrados si se almacenan.
- **Criterios de aceptación:** registro, login, logout y recuperación operativos; OAuth validado cuando haya credenciales.
- **Pruebas:** unitarias de hashing y sesiones; E2E condicionada a credenciales.
- **Entregable:** autenticación integrada y commit `feat(auth):`.
- **Estado:** `pending`. **Bloqueada parcialmente:** credenciales OAuth/SMTP pendientes.

### F1-07 — Implementar autorización por propiedad

- **Objetivo:** verificar autenticación, existencia, propiedad y permiso en cada caso de uso; responder 404 para recursos inaccesibles.
- **Dependencias:** F1-05, F1-06.
- **Alcance:** servicio de autorización centralizado y su aplicación a todos los casos de uso privados.
- **Archivos afectados:** `src/application/**`, rutas privadas.
- **Restricciones:** no confiar en el UUID ni en validaciones del frontend.
- **Criterios de aceptación:** usuario ajeno recibe 404 al intentar cualquier operación sobre documento o recurso privado.
- **Pruebas:** escenarios 1, 2 y 5 del §23.1.
- **Entregable:** autorización centralizada y commit `fix(auth):` o `feat(auth):`.
- **Estado:** `pending`.

### F1-08 — Configurar seguridad general

- **Objetivo:** cabeceras de seguridad, CSP, HTTPS en producción, saneamiento con DOMPurify + jsdom, límites de archivos, validación de configuración y logs sin datos sensibles.
- **Dependencias:** F1-01.
- **Alcance:** middleware de cabeceras, saneamiento centralizado, validación de entorno y `.env.example`.
- **Archivos afectados:** configuración de Astro, `src/infrastructure/security/**`, `.env.example`.
- **Restricciones:** `.env` excluido; sin secretos reales en ejemplos ni logs.
- **Criterios de aceptación:** cabeceras presentes; HTML no confiable saneado; arranque falla con configuración inválida.
- **Pruebas:** unitarias de saneamiento (XSS) y revisión de cabeceras.
- **Entregable:** seguridad base y commit `chore:` o `feat(security):`.
- **Estado:** `pending`.

### F1-09 — Configurar sistema de diseño y temas

- **Objetivo:** design tokens (colores, tipografía, espaciado, bordes, sombras), modos claro, oscuro y automático con preferencia persistente, accesibilidad WCAG 2.2 AA.
- **Dependencias:** F1-01.
- **Alcance:** tokens CSS, componentes base, selector de tema y persistencia de preferencia.
- **Archivos afectados:** `src/presentation/styles/**`, componentes base.
- **Restricciones:** el tema no modifica el contenido del documento; identidad visual corporativa definida en AGENTS.md.
- **Criterios de aceptación:** contraste suficiente, foco visible, targets táctiles adecuados y tema persistente.
- **Pruebas:** axe-core y comprobación visual en claro/oscuro.
- **Entregable:** sistema de diseño y commit `feat(ui):`.
- **Estado:** `pending`.

### F1-10 — Configurar PWA

- **Objetivo:** `@vite-pwa/astro` 2.0.5 en `astro.config.mjs`, manifest, service worker, iconos derivados del original y precaché solo del shell (ADR-005).
- **Dependencias:** F1-01.
- **Alcance:** integración `AstroPWA`, manifest, generación de iconos y reglas de caché.
- **Archivos afectados:** `astro.config.mjs`, `public/**`.
- **Restricciones:** nunca cachear documentos privados ni respuestas autenticadas; no alterar proporciones del icono original.
- **Criterios de aceptación:** instalable; precaché limitado al shell; rutas autenticadas excluidas.
- **Pruebas:** inspección del service worker y manifest; escenario de caché privada.
- **Entregable:** PWA configurada y commit `feat(pwa):`.
- **Estado:** `pending`.

### F1-11 — Implementar edición offline

- **Objetivo:** borradores en IndexedDB particionados por cuenta, limpieza al logout y resolución de conflictos por duplicado con aviso (ADR-006).
- **Dependencias:** F1-06, F1-10.
- **Alcance:** repositorio local, particionamiento, limpieza y flujo de resolución.
- **Archivos afectados:** `src/infrastructure/offline/**`, `src/application/**`.
- **Restricciones:** nunca sobrescritura silenciosa; IndexedDB no se presenta como almacenamiento seguro.
- **Criterios de aceptación:** logout elimina borradores; un conflicto genera un duplicado y avisa al usuario.
- **Pruebas:** limpieza al logout y resolución por duplicado.
- **Entregable:** edición offline y commit `feat(offline):`.
- **Estado:** `pending`.

### F1-12 — Implementar interfaz StorageProvider inicial

- **Objetivo:** abstraer el almacenamiento de imágenes, firmas y miniaturas con una implementación local persistente (ADR-010).
- **Dependencias:** F1-03, F1-04.
- **Alcance:** interfaz `StorageProvider`, implementación local, validación de tipos y tamaños, claves opacas.
- **Archivos afectados:** `src/domain/**`, `src/infrastructure/storage/**`.
- **Restricciones:** interfaz mínima; preparar sin implementar S3; saneamiento de SVG.
- **Criterios de aceptación:** recursos privados protegidos por autorización; sin path traversal ni ejecución de archivos.
- **Pruebas:** validación de archivos y acceso no autorizado.
- **Entregable:** almacenamiento abstraido y commit `refactor(storage):`.
- **Estado:** `pending`.

### F1-13 — Configurar integración continua

- **Objetivo:** flujo de GitHub Actions con pnpm, instalación reproducible, lint, formato, tipos, pruebas, build y auditoría (ADR-009).
- **Dependencias:** F1-02.
- **Alcance:** `.github/workflows/ci.yml`.
- **Archivos afectados:** `.github/**`.
- **Restricciones:** sin despliegue ni publicación automática sin aprobación; sin secretos en el repositorio.
- **Criterios de aceptación:** el flujo ejecuta todas las validaciones y falla ante errores reales.
- **Pruebas:** ejecución del flujo en un commit de prueba.
- **Entregable:** CI configurada y commit `ci:`.
- **Estado:** `pending`.

### F1-14 — Ejecutar pruebas de concepto de alto riesgo

- **Objetivo:** validar Tiptap + JSON canónico, Better Auth + SSR + SQLite, PWA con precaché restringido, exportación HTML sin red, PDF con Playwright sin JS/red y resolución offline por duplicado.
- **Dependencias:** F1-03, F1-06, F1-10, F1-11.
- **Alcance:** experimentos aislados y registro de resultados.
- **Archivos afectados:** directorio temporal de PoC y `docs/testing/strategy.md` si requiere ajuste.
- **Restricciones:** no declarar resultados no ejecutados; documentar motivos de bloqueo.
- **Criterios de aceptación:** cada PoC tiene resultado verificado o bloqueo documentado.
- **Pruebas:** las propias PoC.
- **Entregable:** registro de resultados y commit `test:` o `docs:`.
- **Estado:** `pending`. **Nota:** ninguna PoC ha sido ejecutada hasta la fecha de esta entrega.

---

## Resumen de estados

| ID            | Estado    |
| ------------- | --------- |
| F1-01 … F1-14 | `pending` |

`F1-06` tiene un bloqueo parcial por credenciales externas. `F1-14` no ha comenzado y ninguna PoC está ejecutada.

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Estado operativo](STATUS.md)
- [Decisiones aprobadas](../decisions/README.md)
