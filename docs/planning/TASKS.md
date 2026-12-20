# Tareas de la Fase 1 — Fundamentos

> **Estado general:** en implementación. Parte de la Fase 1 ya está integrada y validada; quedan pendientes OAuth/SMTP (credenciales externas), saneamiento/cabeceras, edición offline y las PoC de alto riesgo. Los estados se actualizan aquí; el progreso agregado y los bloqueos se registran en `STATUS.md`.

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
- **Estado:** `done`.

### F1-02 — Configurar herramientas de calidad

- **Objetivo:** lint, formato, verificación de tipos y scripts unificados.
- **Dependencias:** F1-01.
- **Alcance:** ESLint, Prettier, scripts `lint`, `format:check`, `typecheck`, `test`, `build`.
- **Archivos afectados:** configuraciones de herramientas y `package.json`.
- **Restricciones:** un solo gestor de paquetes; sin desactivar reglas para ocultar errores.
- **Criterios de aceptación:** los comandos fallan ante errores reales y pasan con el código base limpio.
- **Pruebas:** ejecución de los scripts en local.
- **Entregable:** toolchain configurada y commit `chore:`.
- **Estado:** `done`.

### F1-03 — Configurar arquitectura por capas y pipeline de renderizado

- **Objetivo:** implantar `presentation`, `application`, `domain`, `infrastructure`, reglas de dependencias y el pipeline único de renderizado (ADR-010).
- **Dependencias:** F1-01.
- **Alcance:** estructura de directorios, interfaces de repositorio y `StorageProvider`, estilos base del pipeline.
- **Archivos afectados:** `src/**`.
- **Restricciones:** el dominio no depende de frameworks ni de persistencia; sin abstracciones prematuras.
- **Criterios de aceptación:** el flujo de dependencias apunta al dominio; existe un único conjunto de reglas de presentación.
- **Pruebas:** verificación manual de importaciones y revisión de código.
- **Entregable:** esqueleto arquitectónico y commit `refactor:` o `feat:`.
- **Estado:** `done` (capas `domain/application/infrastructure` y `src/styles/document.css`; el renderizador compartido de documentos se incorpora en Fase 3).

### F1-04 — Configurar base de datos y migraciones

- **Objetivo:** better-sqlite3 13.2.0, Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, SQLite >=3.51.3, WAL, `foreign_keys=ON` y migraciones versionadas (ADR-004).
- **Dependencias:** F1-03.
- **Alcance:** cliente de BD, configuración de conexión, migración inicial, tabla `schema_migrations`.
- **Archivos afectados:** `src/infrastructure/db/**`, `drizzle.config.ts`.
- **Restricciones:** consultas parametrizadas; backups con `sqlite.backup()`/`VACUUM INTO`, nunca copia en caliente.
- **Criterios de aceptación:** migraciones aplicadas en vacío y sobre BD existente; PRAGMAs verificados.
- **Pruebas:** integración con SQLite temporal; verificación de integridad.
- **Entregable:** persistencia configurada y commit `feat(db):`.
- **Estado:** `done` (migración `0000` generada y verificada sobre BD vacía; PRAGMAs WAL/foreign_keys/busy_timeout en `client.ts`).

### F1-05 — Implementar UUID v4 y repositorios

- **Objetivo:** generar UUID públicos con `crypto.randomUUID()`, restricción `UNIQUE`, clave interna `INTEGER` no expuesta y repositorios de documento y recurso (ADR-004).
- **Dependencias:** F1-04.
- **Alcance:** entidades `document`, `resource`, índices y repositorios.
- **Archivos afectados:** `src/domain/**`, `src/infrastructure/db/**`.
- **Restricciones:** prohibido `Math.random()`; ningún identificador consecutivo expuesto.
- **Criterios de aceptación:** UUID válidos, únicos e inmutables; clave interna ausente en respuestas.
- **Pruebas:** unicidad, validación de UUID y no secuencialidad.
- **Entregable:** repositorios y commit `feat(documents):`.
- **Estado:** `done` (`src/lib/uuid.ts`, `DrizzleDocumentRepository`, `DocumentService` y tests de uuid/ownersok).

### F1-06 — Implementar autenticación con Better Auth

- **Objetivo:** correo y contraseña con Argon2id, Google, Facebook y Microsoft Entra ID, sesiones en BD, verificación de correo, recuperación, rate limiting y cookies seguras (ADR-003).
- **Dependencias:** F1-04.
- **Alcance:** configuración de Better Auth 1.7.30, proveedores, hashing, sesiones y rutas de autenticación.
- **Archivos afectados:** `src/infrastructure/auth/**`, rutas de presentación.
- **Restricciones:** secretos por entorno; sin credenciales en repositorio; tokens cifrados si se almacenan.
- **Criterios de aceptación:** registro, login, logout y recuperación operativos; OAuth validado cuando haya credenciales.
- **Pruebas:** unitarias de hashing y sesiones; E2E condicionada a credenciales.
- **Entregable:** autenticación integrada y commit `feat(auth):`.
- **Estado:** `in_progress` (Argon2id verificado con round-trip; handler, schema, SMTP y proveedores implementados; botones OAuth de Google y Facebook añadidos y URLs de autorización validadas; **SMTP de Brevo validado** tras autorizar la IP; flujo de recuperación de contraseña añadido; corregida la carga de `.env` en `process.env`; **gestion de cuenta** con perfil (nombre y foto), **cambio de contraseña** y **eliminación de cuenta** con borrado de datos asociados). Pendiente: credenciales Microsoft y validación OAuth extremo a extremo (URI de redirección en consolas).

### F1-07 — Implementar autorización por propiedad

- **Objetivo:** verificar autenticación, existencia, propiedad y permiso en cada caso de uso; responder 404 para recursos inaccesibles.
- **Dependencias:** F1-05, F1-06.
- **Alcance:** servicio de autorización centralizado y su aplicación a todos los casos de uso privados.
- **Archivos afectados:** `src/application/**`, rutas privadas.
- **Restricciones:** no confiar en el UUID ni en validaciones del frontend.
- **Criterios de aceptación:** usuario ajeno recibe 404 al intentar cualquier operación sobre documento o recurso privado.
- **Pruebas:** escenarios 1, 2 y 5 del §23.1.
- **Entregable:** autorización centralizada y commit `fix(auth):` o `feat(auth):`.
- **Estado:** `done` (propiedad en repositorio/servicio, redirección de `/documents` a `/login` sin sesión y mapeo a 404/unauthorized en las acciones de documentos).

### F1-08 — Configurar seguridad general

- **Objetivo:** cabeceras de seguridad, CSP, HTTPS en producción, saneamiento con DOMPurify + jsdom, límites de archivos, validación de configuración y logs sin datos sensibles.
- **Dependencias:** F1-01.
- **Alcance:** middleware de cabeceras, saneamiento centralizado, validación de entorno y `.env.example`.
- **Archivos afectados:** configuración de Astro, `src/infrastructure/security/**`, `.env.example`.
- **Restricciones:** `.env` excluido; sin secretos reales en ejemplos ni logs.
- **Criterios de aceptación:** cabeceras presentes; HTML no confiable saneado; arranque falla con configuración inválida.
- **Pruebas:** unitarias de saneamiento (XSS) y revisión de cabeceras.
- **Entregable:** seguridad base y commit `chore:` o `feat(security):`.
- **Estado:** `done` (saneamiento con DOMPurify+jsdom, cabeceras de seguridad y CSP estricta `script-src 'self'`, scripts y estilos externalizados; la validación de arranque cubre el secreto de autenticación).

### F1-09 — Configurar sistema de diseño y temas

- **Objetivo:** design tokens (colores, tipografía, espaciado, bordes, sombras), modos claro, oscuro y automático con preferencia persistente, accesibilidad WCAG 2.2 AA.
- **Dependencias:** F1-01.
- **Alcance:** tokens CSS, componentes base, selector de tema y persistencia de preferencia.
- **Archivos afectados:** `src/presentation/styles/**`, componentes base.
- **Restricciones:** el tema no modifica el contenido del documento; identidad visual corporativa definida en AGENTS.md.
- **Criterios de aceptación:** contraste suficiente, foco visible, targets táctiles adecuados y tema persistente.
- **Pruebas:** axe-core y comprobación visual en claro/oscuro.
- **Entregable:** sistema de diseño y commit `feat(ui):`.
- **Estado:** `done` (tokens, temas claro/oscuro/auto y estilos base; el selector de tema persistente se conecta con la interfaz en Fase 2).

### F1-10 — Configurar PWA

- **Objetivo:** `@vite-pwa/astro` 2.0.5 en `astro.config.mjs`, manifest, service worker, iconos derivados del original y precaché solo del shell (ADR-005).
- **Dependencias:** F1-01.
- **Alcance:** integración `AstroPWA`, manifest, generación de iconos y reglas de caché.
- **Archivos afectados:** `astro.config.mjs`, `public/**`.
- **Restricciones:** nunca cachear documentos privados ni respuestas autenticadas; no alterar proporciones del icono original.
- **Criterios de aceptación:** instalable; precaché limitado al shell; rutas autenticadas excluidas.
- **Pruebas:** inspección del service worker y manifest; escenario de caché privada.
- **Entregable:** PWA configurada y commit `feat(pwa):`.
- **Estado:** `done` (integración `AstroPWAIntegration` con `generateSW`, manifest, iconos derivados y precaché del shell generado en `build`).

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
- **Estado:** `done` (`StorageProvider` + `LocalStorageProvider` con validación de clave UUID y tests de path traversal).

### F1-13 — Configurar integración continua

- **Objetivo:** flujo de GitHub Actions con pnpm, instalación reproducible, lint, formato, tipos, pruebas, build y auditoría (ADR-009).
- **Dependencias:** F1-02.
- **Alcance:** `.github/workflows/ci.yml`.
- **Archivos afectados:** `.github/**`.
- **Restricciones:** sin despliegue ni publicación automática sin aprobación; sin secretos en el repositorio.
- **Criterios de aceptación:** el flujo ejecuta todas las validaciones y falla ante errores reales.
- **Pruebas:** ejecución del flujo en un commit de prueba.
- **Entregable:** CI configurada y commit `ci:`.
- **Estado:** `done` (`ci.yml` con pnpm 11.5.2, Node 26, lint/format/typecheck/check/test/build/audit).

### F1-14 — Ejecutar pruebas de concepto de alto riesgo

- **Objetivo:** validar Tiptap + JSON canónico, Better Auth + SSR + SQLite, PWA con precaché restringido, exportación HTML sin red, PDF con Playwright sin JS/red y resolución offline por duplicado.
- **Dependencias:** F1-03, F1-06, F1-10, F1-11.
- **Alcance:** experimentos aislados y registro de resultados.
- **Archivos afectados:** directorio temporal de PoC y `docs/testing/strategy.md` si requiere ajuste.
- **Restricciones:** no declarar resultados no ejecutados; documentar motivos de bloqueo.
- **Criterios de aceptación:** cada PoC tiene resultado verificado o bloqueo documentado.
- **Pruebas:** las propias PoC.
- **Entregable:** registro de resultados y commit `test:` o `docs:`.
- **Estado:** `in_progress` (Tiptap↔JSON canónico verificado con `tests/poc/tiptap-roundtrip.test.ts`; Better Auth + SSR + SQLite verificado con prueba de humo de registro/login; precaché PWA verificado en build; PDF sin JS/red y exportación/importación HTML sin red verificados en Fase 4. Pendiente únicamente la resolución offline).

---

## Resumen de estados

| ID    | Estado        | Notas                                                                                                                                                     |
| ----- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1-01 | `done`        | Proyecto base Astro 7.5.2 + pnpm                                                                                                                          |
| F1-02 | `done`        | ESLint, Prettier, scripts de calidad                                                                                                                      |
| F1-03 | `done`        | Capas + `document.css`; renderizador compartido en Fase 3                                                                                                 |
| F1-04 | `done`        | Migración `0000` y PRAGMAs verificados                                                                                                                    |
| F1-05 | `done`        | UUID v4 + repositorios + tests                                                                                                                            |
| F1-06 | `in_progress` | Correo/contraseña, OAuth (Google/Facebook), SMTP, recuperación y gestión de cuenta (perfil, contraseña y eliminación) listos; falta Microsoft y E2E OAuth |
| F1-07 | `done`        | Propiedad + redirección de rutas + mapeo a 404                                                                                                            |
| F1-08 | `done`        | Saneamiento (DOMPurify+jsdom), cabeceras y CSP estricta                                                                                                   |
| F1-09 | `done`        | Tokens y temas; persistencia del selector en Fase 2                                                                                                       |
| F1-10 | `done`        | PWA con `generateSW` y precaché de shell                                                                                                                  |
| F1-11 | `pending`     | Edición offline no iniciada                                                                                                                               |
| F1-12 | `done`        | `StorageProvider` + `LocalStorageProvider` + tests                                                                                                        |
| F1-13 | `done`        | CI configurada                                                                                                                                            |
| F1-14 | `in_progress` | Tiptap/Auth/PWA/PDF/HTML verificadas; solo resolución offline pendiente                                                                                   |

`F1-06` tiene un bloqueo parcial por credenciales externas (Microsoft Entra ID y validación OAuth extremo a extremo). `F1-11` (edición offline) no ha comenzado; `F1-14` tiene cinco PoC verificadas y una pendiente (resolución offline).

## Referencias

- [Hoja de ruta](ROADMAP.md)
- [Estado operativo](STATUS.md)
- [Decisiones aprobadas](../decisions/README.md)
