# ADR-002: Tiptap como editor enriquecido

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de Editor

## Contexto

El editor es el componente principal de Documovia. Debe ofrecer una experiencia similar a un procesador de texto, con encabezados H1–H6, tablas con inserción y eliminación de filas y columnas, imágenes redimensionables con texto alternativo, firmas manuscritas, historial de cambios y guardado automático. La licencia debe ser compatible con un repositorio público y con una futura comercialización.

## Problema

Elegir un editor que proporcione las funcionalidades esenciales sin exigir una licencia comercial de pago, que sea extensible con componentes propios y cuya representación interna no acople permanentemente el contenido a la biblioteca.

## Alternativas

- **Tiptap 3** (licencia MIT): construido sobre ProseMirror, con extensiones para tablas, imágenes e historial. Permite una representación JSON propia y personalización total de la barra de herramientas.
- **CKEditor 5**: maduro, pero con funcionalidades relevantes sujetas a licencia comercial.
- **TinyMCE**: licencia GPLv2+ o comercial, con exportación PDF de pago: incompatible con el modelo de negocio previsto.
- **Lexical**: limitaciones en tablas anidadas y gestión de imágenes propias.
- **ProseMirror**: núcleo excelente, pero exige construir toda la interfaz de usuario desde cero.

## Decisión

Adoptar **Tiptap 3** (MIT) como editor enriquecido. La representación canónica del documento será un **JSON propio y versionado**, independiente del documento interno del editor. La firma manuscrita se implementará de forma propia mediante **Canvas y Pointer Events**, conservando la transparencia del fondo.

## Justificación

Tiptap ofrece las funcionalidades obligatorias del MVP con licencia MIT, extensible mediante extensiones y compatible con un esquema documental propio. La separación entre el JSON canónico y el estado del editor evita que el contenido quede acoplado a una biblioteca específica y facilita migraciones futuras, exportación, importación y saneamiento.

## Consecuencias

- Se define un esquema documental con `schemaVersion` y adaptadores entre JSON canónico y estado de Tiptap.
- La barra de herramientas se construye a medida, accesible y adaptable a móvil.
- La firma manuscrita se desarrolla como extensión propia, sin dependencia de un proveedor externo.
- Las imágenes y firmas se referencian por UUID, no se incrustan en el contenido canónico.

## Riesgos

- El mapeo entre el JSON canónico y el documento de Tiptap debe cubrir todas las extensiones usadas y versionarse.
- Las actualizaciones de Tiptap pueden cambiar la estructura del documento interno; se mitiga con pruebas de serialización y deserialización.

## Referencias

- Tiptap: https://tiptap.dev
- ProseMirror: https://prosemirror.net
- Historial de decisiones: [índice de ADR](README.md)
