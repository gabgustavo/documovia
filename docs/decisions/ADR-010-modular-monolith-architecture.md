# ADR-010: Monolito modular por capas

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura

## Contexto

Documovia debe ser mantenible y extensible, con separación entre presentación, aplicación, dominio e infraestructura, preparada para migrar la persistencia a PostgreSQL y el almacenamiento a servicios compatibles con S3, sin implementar microservicios en la primera versión.

## Problema

Definir una arquitectura inicial que equilibre simplicidad operativa, bajo acoplamiento y capacidad de evolución futura, evitando tanto el código monolítico desorganizado como la sobreingeniería.

## Alternativas

- **Microservicios**: escalabilidad por servicio, pero complejidad operativa injustificada en el MVP.
- **Arquitectura hexagonal estricta**: mayor rigor, pero más andamiaje del necesario para el alcance actual.
- **Monolito modular por capas**: una sola unidad desplegable con módulos bien delimitados e inversión de dependencias donde aporta valor.

## Decisión

Adoptar un **monolito modular por capas**:

- **Presentación**: interfaces Astro, componentes, navegación y estado de la aplicación.
- **Aplicación**: casos de uso, orquestación, validación y autorización.
- **Dominio**: entidades, reglas de negocio y representación canónica del documento.
- **Infraestructura**: persistencia, almacenamiento de recursos, autenticación y servicios externos.

El flujo de dependencias apunta hacia el dominio. Se define un **único pipeline de renderizado** compartido entre editor, visualizador y exportadores. La representación canónica del documento es **JSON con `schemaVersion`**. Se define una interfaz **`StorageProvider`** preparada para una futura implementación S3.

## Justificación

Un monolito modular reduce el costo operativo del MVP y simplifica el despliegue, manteniendo límites claros entre capas. La inversión de dependencias en los puntos de salida (persistencia y almacenamiento) permite sustituir SQLite por PostgreSQL o el sistema de archivos por S3 sin modificar la lógica de negocio. El pipeline de renderizado único evita duplicar reglas de presentación entre editor, visualizador y exportadores.

## Consecuencias

- Los repositorios y proveedores de almacenamiento se exponen al dominio solo mediante interfaces.
- Los casos de uso centralizan validación y autorización; las interfaces no son la única barrera de seguridad.
- La estructura de directorios sigue las capas y se documenta en `docs/architecture/overview.md`.
- La futura incorporación de planes, suscripciones y compartición no requiere cambiar la arquitectura base.

## Riesgos

- Sin disciplina, las capas pueden acoplarse accidentalmente; se mitiga con revisión de código y pruebas.
- La abstracción de almacenamiento debe mantenerse mínima para no caer en abstracciones prematuras.
- La migración a PostgreSQL requiere revisar consultas y tipos específicos de SQLite.

## Referencias

- AGENTS.md, secciones 5, 9 y 19
- [ADR-004: Persistencia con SQLite](ADR-004-sqlite-persistence.md)
- [ADR-002: Tiptap como editor enriquecido](ADR-002-tiptap-rich-text-editor.md)
- Historial de decisiones: [índice de ADR](README.md)
