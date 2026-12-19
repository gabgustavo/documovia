# Visión general de la seguridad

> **Estado del proyecto:** las medidas están **implementadas** y cubiertas por pruebas de seguridad (`tests/security/`). La edición offline (ADR-006) está aplazada por complejidad y no bloquea el MVP en línea.

La seguridad se aplica desde el diseño, con las recomendaciones vigentes de OWASP como referencia. Los documentos son **privados por defecto**. La posesión de un UUID **no constituye autorización**.

## Autenticación

Según ADR-003, se utiliza **Better Auth 1.7.30**:

- Registro, inicio de sesión, cierre de sesión, recuperación de contraseña y verificación de correo.
- Proveedores OAuth: Google, Facebook y Microsoft Entra ID (`issuer common/v2.0`, compatible con cuentas Outlook/Hotmail).
- Hash de contraseñas con **Argon2id nativo** (`m=19456 KiB`, `t=2`, `p=1`, `nonce` de 16 bytes). Nunca texto plano.
- Sesiones en base de datos, con revocación y gestión de ciclo de vida.
- Vinculación de proveedores solo mediante **correo verificado**.
- Token del proveedor solo si es necesario y **cifrado en reposo**.
- **Rate limiting** con `storage=database` para frenar fuerza bruta.
- Cookies `HttpOnly`, `Secure` y `SameSite` según el contexto.
- Los secretos se inyectan por variables de entorno; nunca se registran en logs ni se versionan.

## Autorización por propiedad

Cada operación sobre un recurso privado verifica, en el servidor:

1. Que el usuario esté autenticado.
2. Que el documento o recurso exista.
3. Que pertenezca al usuario o que exista un permiso explícito.
4. Que el usuario tenga autorización para la operación concreta.

Aplica a visualización, edición, eliminación, duplicación, exportación, descarga de recursos, miniaturas, imágenes, firmas e historial de versiones cuando exista.

Ante un recurso inexistente o no accesible se devuelve **HTTP 404**, evitando revelar su existencia. Las verificaciones se centralizan en la capa de aplicación; el frontend no es una barrera de seguridad.

## Protección de recursos

- Los recursos privados no se sirven desde rutas estáticas públicas sin control de acceso.
- Imágenes, firmas, miniaturas y exportaciones almacenadas pasan por el mismo control de autorización que el documento.
- El nombre del archivo no se usa como identificador; se usan UUID y claves opacas de `StorageProvider`.
- Se valida el tipo real del archivo, la extensión permitida, el tamaño y las dimensiones de imágenes.
- El SVG, si se permite, se sanea. Se evita path traversal, ejecución de archivos cargados y exposición de metadatos innecesarios.
- Se gestionan archivos huérfanos tras eliminaciones.

## Saneamiento de HTML

- El contenido no confiable se sanea con **DOMPurify + jsdom** en el servidor antes de persistirse o renderizarse.
- La importación HTML usa **listas de elementos y atributos permitidos**, valida estilos CSS y protocolos de URL, y elimina scripts y recursos externos no autorizados.
- Nunca se inserta HTML no sanitizado directamente en el DOM.
- Los metadatos de los archivos exportados son falsificables: se validan al importar y no se consideran prueba de autenticidad.
- No se confía en identificadores, propietarios ni permisos procedentes de un archivo importado; el documento importado recibe un nuevo UUID y se asocia al usuario autenticado.

## Documentos exportados

- HTML autónomo: CSS embebido, recursos en data URIs, **sin scripts** y CSP mediante `meta`.
- PDF generado con Playwright en un contexto **sin JavaScript y sin red**, con timeout y concurrencia limitados, sin SSRF ni acceso arbitrario a archivos del servidor, y con limpieza de temporales.
- Se informa al usuario de que los archivos ya descargados quedan fuera de los controles de Documovia. No se promete revocación sobre ellos.

## Caché y privacidad local

- El service worker precachea solo el **shell** de la aplicación (ADR-005). **Nunca** cachea documentos privados ni respuestas autenticadas.
- La edición offline con IndexedDB (ADR-006) está **aplazada** por complejidad; cuando se implemente, los borradores se particionarán por cuenta y se limpiarán al cerrar sesión.
- IndexedDB no se presenta al usuario como almacenamiento seguro.

## Cabeceras y configuración

- **HTTPS obligatorio en producción.**
- Cabeceras de seguridad: `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` / `frame-ancestors`, `Referrer-Policy` y `Permissions-Policy` según corresponda.
- CORS solo si es necesario y con orígenes explícitos.
- `package.json` y scripts configurados con pnpm (ADR-009); `.env.example` sin secretos reales y `.env` excluido del repositorio.
- Validación de la configuración al arrancar; errores sin stack traces en producción.
- Logs estructurados sin contraseñas, tokens ni contenido privado de documentos o firmas.

## Riesgos

- Los archivos exportados no pueden protegerse tras su descarga: es una limitación del formato, no un defecto corregible.
- El saneamiento debe revisarse cuando se añadan nuevas extensiones al editor.
- La generación de PDF requiere límites estrictos de recursos para evitar abuso.

## Referencias

- [ADR-003: Better Auth](../decisions/ADR-003-better-auth-authentication.md)
- [ADR-005: PWA](../decisions/ADR-005-pwa-with-vite-pwa-astro.md)
- [ADR-006: Edición offline](../decisions/ADR-006-offline-editing-in-mvp.md)
- [ADR-007: Exportación autónoma](../decisions/ADR-007-standalone-html-and-pdf-export.md)
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- DOMPurify: https://github.com/cure53/DOMPurify
