# Changelog

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/):
`MAYOR.MENOR.PARCHE`.

- **MAYOR** (X.y.z): cambios incompatibles hacia atrás. El proyecto aún no ha
  llegado a `1.0.0`; durante `0.x` los cambios incompatibles suben el **MENOR**.
- **MENOR** (x.Y.z): funcionalidades nuevas de forma compatible.
- **PARCHE** (x.y.Z): correcciones de errores compatibles.

> **Cómo actualizar la versión:** en cada cambio que lo amerite,
>
> 1. añade la entrada correspondiente bajo `[Unreleased]` (secciones
>    `Added` / `Changed` / `Fixed` / `Removed` / `Security`), y cuando prepares
>    un hito o una liberación:
> 2. mueve `[Unreleased]` a una nueva entrada con la versión y la fecha, y
> 3. actualiza el campo `version` en `package.json` y el enlace de abajo.

## [Unreleased]

## [0.2.0] - 2026-12-21

Primera versión funcional del MVP en línea. Recoge el trabajo de las Fases 0 a 5
y parte de la Fase 6 (autenticación, administrador de documentos, editor,
importación/exportación, visualizador y PWA).

### Added

- Autenticación con correo y contraseña (Argon2id nativo) y OAuth de Google,
  Facebook y Microsoft; verificación de correo, recuperación de contraseña y
  política de contraseñas robusta.
- Administrador privado de documentos: vistas de tabla y cuadrícula, miniaturas
  del contenido real, búsqueda de texto completo (SQLite FTS5), ordenamiento,
  paginación, renombrado, duplicado y eliminación (individual y masiva).
- Identificadores públicos UUID v4 y autorización por propiedad con 404 ante
  recursos ajenos.
- Editor enriquecido con Tiptap: títulos H1–H6, formatos de texto, listas,
  enlaces, citas, tablas (con colspan/rowspan), imágenes (subida validada,
  redimensionado y alineación), firmas manuscritas, formas, fuentes, tamaños,
  interlineado, alineación, deshacer/rehacer y guardado manual/automático.
- Exportación a HTML autónomo (sin dependencias externas) e importación de HTML
  con saneamiento; exportación PDF paginada con texto seleccionable y buscable.
- Visualizador de solo lectura libre de distracciones (`/documents/:id/preview`).
- PWA instalable: Web App Manifest, service worker con precaché del shell y
  página offline.
- Página de cuenta: perfil, avatar, vinculación de proveedores, establecimiento
  y cambio de contraseña (con reautenticación reciente) y eliminación de cuenta.
- Atribución de autoría (meta `author`, `rel=author`, pie de página y
  `humans.txt`).

### Security

- Cabeceras de seguridad estrictas y CSP por página; saneamiento HTML con
  DOMPurify; validación de archivos (tipo real, dimensiones y tamaño);
  prevención de ejecución de scripts en importados y en la generación de PDF.
- Hasheo de contraseñas con Argon2id, sesiones en base de datos y rate limiting.

### Changed

- Campo `version` en `package.json` actualizado de `0.1.0` a `0.2.0`.

## [0.1.0] - 2026-12-18

Estructura inicial del proyecto (scaffold Astro 7, pnpm y herramientas),
documentación de arquitectura y decisiones, y licencia propietaria.

[Unreleased]: https://github.com/gabgustavo/documovia/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/gabgustavo/documovia/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/gabgustavo/documovia/releases/tag/v0.1.0
