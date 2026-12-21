# ADR-011: Búsqueda de texto completo con SQLite FTS5

- **Fecha:** 2026-12-21
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura

## Contexto

La lista de documentos debe buscar por título y por contenido completo, sin distinguir mayúsculas ni tildes, respetando la propiedad de cada usuario y con paginación. La búsqueda anterior usaba `LIKE` sobre el título, lo que no cubría el contenido y obligaba a un barrido secuencial.

## Problema

Elegir un mecanismo de búsqueda que sea rápido, seguro, mantenible y que no acople el producto a SQLite, permitiendo migrar a PostgreSQL o MariaDB sin reescribir la lógica de negocio.

## Alternativas

- **`LIKE` sobre `content_json`**: trivial, pero secuencial, sin relevancia y sin insensibilidad a tildes.
- **Motor de búsqueda externo (Meilisearch, Typesense, Elasticsearch)**: potente, pero añade infraestructura y dependencias operativas injustificadas en el MVP.
- **FTS5 de SQLite**: búsqueda de texto completo nativa, sin dependencias nuevas, con tokenizador `unicode61 remove_diacritics 2` para insensibilidad a mayúsculas y tildes.

## Decisión

Usar **SQLite FTS5** con una tabla virtual `document_search` que indexa únicamente el **texto visible** (título y cuerpo extraído del JSON canónico, sin etiquetas ni metadatos). El `rowid` de la tabla virtual refleja el `id` interno del documento.

La implementación se aísla tras una interfaz **`SearchIndex`** (`upsert`, `remove`, `search`, `count`, `reindexAll`) en la capa de aplicación, con una implementación **`SqliteFtsSearchIndex`** en infraestructura. El repositorio de documentos mantiene el índice sincronizado al crear, editar, renombrar, importar, duplicar y eliminar documentos, y reindexa los existentes al arrancar.

## Justificación

FTS5 está integrado en SQLite (sin dependencias nuevas), evita barridos secuenciales y resuelve la insensibilidad a mayúsculas y tildes mediante el tokenizador. La interfaz `SearchIndex` permite sustituir FTS5 por `tsvector`/`MATCH ... AGAINST` en PostgreSQL o MariaDB sin tocar la capa de aplicación. Las consultas usan parámetros enlazados y filtran siempre por `owner_id` y `deleted_at IS NULL`.

## Consecuencias

- La búsqueda es por texto completo (título + contenido), insensible a mayúsculas y tildes, con paginación y debounce en la interfaz.
- El índice se mantiene sincronizado en cada operación de escritura y se reconstruye al arrancar (idempotente).
- La migración a otro motor de base de datos requiere una nueva implementación de `SearchIndex` y del repositorio, sin cambios en los casos de uso.
- La tabla virtual FTS5 no forma parte del esquema Drizzle; se gestiona mediante una migración SQL manual.
