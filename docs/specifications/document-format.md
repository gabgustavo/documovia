# Formato documental y de intercambio

> **Estado del proyecto:** el formato está **diseñado y aprobado**, pero **no implementado**. Todavía no existe código de serialización, importación ni exportación.

La representación canónica de un documento es un **JSON propio y versionado**, independiente del estado interno del editor (ADR-002). Este JSON es la única fuente de verdad: se persiste, se valida, se sanea, se renderiza y se usa para exportar e importar.

## Representación canónica

Estructura prevista (los nombres de campos son inglés, como corresponde al código fuente):

```json
{
  "schemaVersion": 1,
  "title": "Ejemplo de documento",
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 1 },
      "content": [{ "type": "text", "text": "Título" }]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "Texto de ejemplo",
          "marks": [{ "type": "bold" }]
        }
      ]
    },
    {
      "type": "image",
      "attrs": {
        "resourceId": "550e8400-e29b-41d4-a716-446655440000",
        "alt": "Descripción de la imagen",
        "width": 640,
        "align": "center"
      }
    }
  ]
}
```

### Reglas

- `schemaVersion` identifica la versión del esquema documental y permite migraciones de formato.
- El título se almacena también en la entidad `document` para listados y búsqueda; el contenido canónico es el cuerpo del documento.
- Los nodos cubren encabezados H1–H6, párrafos, marcas de texto (negrita, cursiva, subrayado, tachado, tamaño, familia, color, color de fondo), alineación, listas, sangrías, interlineado, enlaces, citas, separadores, tablas e imágenes.
- Las imágenes y firmas **no** se incrustan en el JSON: se referencian por `resourceId` (UUID) y se recuperan mediante `StorageProvider`.
- La firma manuscrita se representa como un recurso de tipo `signature`, con transparencia conservada.
- El contenido se sanea antes de persistirse y antes de renderizarse, con DOMPurify + jsdom en el servidor.

### Adaptadores

Existen adaptadores explícitos entre el JSON canónico y el documento interno de Tiptap. Las pruebas de serialización y deserialización verifican que el ciclo no pierde información. Las actualizaciones de Tiptap que alteren su estructura interna se absorben en el adaptador, no en el formato canónico.

## Formato de exportación HTML

Definido en ADR-007. El resultado es **un único archivo `.html`**:

- CSS embebido, sin hojas de estilo externas ni CDN.
- Imágenes y firmas convertidas a **data URIs** únicamente en el archivo exportado.
- **Sin JavaScript** y con **CSP mediante `meta`**.
- Metadatos que identifican el generador, la versión del formato de intercambio y la versión del esquema documental.
- Diseño responsivo, tipografía legible, ancho de lectura adecuado, imágenes y tablas adaptables y compatibilidad con impresión.
- Sin barras de herramientas, credenciales, tokens, identificadores internos ni configuración del servidor.
- El archivo debe abrirse directamente en un navegador moderno, sin conexión y sin Documovia.

Los metadatos son **falsificables**: no son prueba de autenticidad y deben validarse durante la importación.

### Versiones

El formato de intercambio y el esquema documental se versionan por separado. Un cambio incompatible incrementa la versión correspondiente y requiere documentar la migración.

## Importación segura

Todo archivo importado se trata como **contenido no confiable**, incluso si declara haber sido generado por Documovia:

1. Validar tamaño y complejidad documental, con límites de memoria.
2. Extraer únicamente el contenido documental; descartar scripts, estructuras administrativas y estilos externos.
3. Sanear con listas de elementos y atributos permitidos, validar estilos CSS y protocolos de URL.
4. Reconstruir el JSON canónico mediante el adaptador inverso.
5. Validar los recursos embebidos; no ejecutar ningún script.
6. No confiar en identificadores, propietarios ni permisos del archivo.

Cada documento importado recibe un **nuevo UUID**, se asocia al usuario autenticado, obtiene sus propias fechas y es independiente del original. No se sobrescriben documentos existentes. Si existen elementos que no pueden reconstruirse, se informa al usuario.

La importación de HTML de terceros queda como evaluación futura; si se implementa, se definirán elementos y estilos compatibles y se advertirán las pérdidas de información.

## Exportación PDF

Se genera desde el mismo pipeline de renderizado, con Playwright en contexto sin JavaScript ni red, formatos A4 y Carta, salida etiquetada con esquema, timeout y concurrencia limitados. No se promete equivalencia visual absoluta entre HTML responsivo y PDF paginado. La importación de PDF está fuera del alcance inicial.

## Ciclo objetivo

Creación → Exportación HTML → Importación HTML → Edición → Exportación, conservando encabezados, párrafos, tablas, imágenes y firmas.

## Referencias

- [ADR-002: Tiptap y JSON canónico](../decisions/ADR-002-tiptap-rich-text-editor.md)
- [ADR-007: Exportación autónoma](../decisions/ADR-007-standalone-html-and-pdf-export.md)
- [Modelo de datos](../database/schema.md)
- [Visión general de la seguridad](../security/overview.md)
