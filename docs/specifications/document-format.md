# Formato documental y de intercambio

> **Estado del proyecto:** el formato está **implementado y versionado** (`schemaVersion: 1`, `formatVersion: 1`). El serializador, la validación, el renderizador, la exportación y la importación están en `src/lib/document/` y `src/application/{export,import}/`.

La representación canónica de un documento es un **JSON propio y versionado**, independiente del estado interno del editor (ADR-002). Este JSON es la única fuente de verdad: se persiste, se valida, se sanea, se renderiza y se usa para exportar e importar.

## Representación canónica

Estructura real (nombres de campo en inglés):

```json
{
  "kind": "documovia-document",
  "schemaVersion": 1,
  "formatVersion": 1,
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 1 },
      "content": [{ "type": "text", "text": "Título" }]
    },
    {
      "type": "paragraph",
      "content": [
        { "type": "text", "text": "Texto " },
        { "type": "text", "text": "en negrita", "marks": [{ "type": "bold" }] }
      ]
    },
    {
      "type": "image",
      "attrs": {
        "src": "/resources/550e8400-e29b-41d4-a716-446655440000",
        "alt": "Descripción"
      }
    },
    {
      "type": "shape",
      "attrs": {
        "variant": "rounded",
        "background": "#EFF6FF",
        "size": "medium",
        "align": "center"
      },
      "content": [
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "Etiqueta" }]
        }
      ]
    }
  ]
}
```

### Nodos

| Tipo                                               | Notas                                                                                                                         |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `doc`                                              | raíz lógica (no se serializa como nodo)                                                                                       |
| `paragraph`                                        | bloque con `content` en línea                                                                                                 |
| `heading`                                          | `attrs.level` 1–6                                                                                                             |
| `text`                                             | `text` + `marks`                                                                                                              |
| `hardBreak`                                        | salto de línea                                                                                                                |
| `bulletList` / `orderedList` / `listItem`          | listas                                                                                                                        |
| `blockquote`                                       | cita                                                                                                                          |
| `codeBlock`                                        | bloque de código (texto)                                                                                                      |
| `horizontalRule`                                   | separador                                                                                                                     |
| `table` / `tableRow` / `tableHeader` / `tableCell` | tablas                                                                                                                        |
| `image`                                            | `attrs.src` (ruta `/resources/<uuid>`) y `attrs.alt`                                                                          |
| `signature`                                        | firma manuscrita; `attrs.src`, `attrs.alt`, transparencia conservada                                                          |
| `shape`                                            | `attrs.variant` (`rounded\|square\|pill\|circle`), `background`, `size` (`small\|medium\|large`), `align`; contenido `block+` |

### Marcas

`bold`, `italic`, `underline`, `strike`, `link` (`attrs.href`), `textStyle` (`attrs.color`), `highlight` (`attrs.color`). La lista permitida se mantiene en `ALLOWED_MARK_TYPES` de `src/lib/document/canonical.ts`.

### Reglas

- `schemaVersion` y `formatVersion` versionan por separado el esquema documental y el formato de intercambio; un cambio incompatible incrementa la versión correspondiente y documenta la migración.
- El título se almacena en la entidad `document` (en BD), no en el JSON; el JSON es el cuerpo del documento.
- Las imágenes y firmas **no** se incrustan en el JSON persistido: se referencian por `attrs.src` (`/resources/<uuid>`) y se recuperan mediante `StorageProvider`. Se convierten a data URI únicamente en el HTML exportado.
- Todo JSON no confiable se valida con `parseCanonicalDocument` (tamaño, profundidad, número de nodos, tipos y marcas permitidos) antes de persistirse.

### Adaptadores

`src/lib/document/` concentra la traducción entre el JSON canónico y los nodos de Tiptap, así como el renderizado a HTML (`renderer.ts`). Las actualizaciones de Tiptap que alteren su estructura interna se absorben en el adaptador, no en el formato canónico.

## Formato de exportación HTML

Definido en ADR-007 (`src/lib/document/export-html.ts`, `src/application/export/export-html-service.ts`). El resultado es **un único archivo `.html`**:

- CSS embebido, sin hojas de estilo externas ni CDN.
- Imágenes y firmas convertidas a **data URIs** únicamente en el archivo exportado.
- **Sin JavaScript ejecutable**; sin embargo se incrusta un bloque inerte `<script type="application/json" id="documovia-content">` con el JSON canónico para reconstruir el contenido editable al importar.
- **CSP vía `meta`**: `default-src 'none'; img-src data:; style-src 'unsafe-inline'`.
- Metadatos que identifican el generador, la versión del formato de intercambio y la versión del esquema documental (en `<meta>`).
- El título del documento se renderiza como `<h1 class="document-title">` al inicio del contenido visible (el título no forma parte del JSON canónico; al reimportar se deriva del nombre de archivo).
- Diseño responsivo, tipografía legible, ancho de lectura adecuado, imágenes y tablas adaptables e higiene de impresión (saltos de página, huérfanas/viudas).
- Sin barras de herramientas, credenciales, tokens, identificadores internos ni configuración del servidor.
- El archivo se abre directamente en un navegador moderno, sin conexión y sin Documovia.

Los metadatos son **falsificables**: no son prueba de autenticidad y se validan durante la importación.

## Importación HTML

Implementada en `src/lib/document/import-html.ts` y `src/application/import/import-html-service.ts`. Todo archivo importado se trata como **contenido no confiable**, incluso si declara haber sido generado por Documovia:

1. Límite de tamaño (`MAX_IMPORT_BYTES`) antes de procesar.
2. Preferir el JSON canónico embebido (round-trip); si no existe, mapear el DOM.
3. Sanear con DOMPurify + jsdom: listas permitidas, sin `style`/`iframe`/`script`, sin `data-*`, imágenes solo en data URI.
4. Validar el JSON con `parseCanonicalDocument`.
5. Convertir recursos embebidos a nuevos recursos privados; **nunca importar imágenes de origen externo/http**.
6. No ejecutar ningún script; no confiar en identificadores, propietarios ni permisos del archivo.

Cada documento importado recibe un **nuevo UUID**, se asocia al usuario autenticado, obtiene sus propias fechas y es independiente del original. No se sobrescriben documentos existentes.

La importación de HTML de terceros aplica la mejora por DOM: se conservan encabezados, párrafos, listas, citas, código, separadores, tablas e imágenes en data URI; los elementos desconocidos o no reconstruibles (incluidas las formas, salvo que venga el JSON embebido) se descartan.

## Exportación PDF

Implementada en `src/infrastructure/pdf/pdf-renderer.ts` y `src/application/export/export-pdf-service.ts`: se renderiza el mismo HTML autónomo con Playwright en contexto **sin JavaScript ni red** (se abortan todas las peticiones salientes), formatos **A4/Carta**, texto seleccionable y etiquetado, con concurrencia limitada (2) y timeouts. No se promete equivalencia visual absoluta entre HTML responsivo y PDF paginado. La importación de PDF queda fuera del alcance inicial.

## Ciclo objetivo

Creación → Exportación HTML → Importación HTML → Edición → Exportación, conservando encabezados, párrafos, tablas, imágenes y firmas. Verificado con tests (`tests/security/export-html.test.ts`, `tests/security/import-html.test.ts`, `tests/unit/renderer.test.ts`) y prueba de humo de navegador.

## Referencias

- [ADR-002: Tiptap y JSON canónico](../decisions/ADR-002-tiptap-rich-text-editor.md)
- [ADR-007: Exportación autónoma](../decisions/ADR-007-standalone-html-and-pdf-export.md)
- [Modelo de datos](../database/schema.md)
- [Visión general de la seguridad](../security/overview.md)
