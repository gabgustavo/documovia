# Visión general de la arquitectura

> **Estado del proyecto:** esta arquitectura está **implementada**. El repositorio contiene el código de aplicación organizado por capas según ADR-010.

Documovia adopta un **monolito modular por capas** (ADR-010): una única unidad desplegable con límites claros entre presentación, aplicación, dominio e infraestructura. El objetivo es mantener bajo acoplamiento y alta cohesión sin introducir microservicios ni infraestructura empresarial en el MVP.

## Capas

### Presentación

Interfaces construidas con **Astro 7.5.x** (ADR-001). Incluye páginas y componentes del administrador, editor, visualizador, autenticación y páginas de producto. Las rutas privadas se sirven con **SSR bajo demanda** mediante el adapter `@astrojs/node`. El editor se integra como componente interactivo.

### Aplicación

Casos de uso que orquestan el flujo: crear, listar, renombrar, duplicar, eliminar, importar y exportar documentos. Centraliza la **validación** y la **autorización por propiedad**. Ninguna operación de este documento debe confiar únicamente en validaciones del frontend.

### Dominio

Entidades y reglas de negocio: documento, recurso gráfico, usuario y la **representación canónica** del documento en JSON con `schemaVersion` (ADR-002, ADR-010). Define las interfaces de repositorio y de almacenamiento consumidas por la capa de aplicación. No depende de Drizzle, Astro ni de bibliotecas de editor.

### Infraestructura

Implementaciones concretas:

- Persistencia con **better-sqlite3 + Drizzle** (ADR-004).
- Autenticación con **Better Auth** y sesiones en base de datos (ADR-003).
- Almacenamiento de recursos mediante la interfaz **`StorageProvider`**.
- Generación de PDF con **Playwright** (ADR-007).
- Service worker y manifest de la PWA (ADR-005).
- Borradores locales en **IndexedDB** (ADR-006, aplazado).

## Flujo de dependencias

Las dependencias apuntan hacia el dominio:

```
Presentación  ->  Aplicación  ->  Dominio  <-  Infraestructura
```

La infraestructura implementa interfaces definidas en el dominio (repositorios, `StorageProvider`, proveedor de autenticación). La aplicación depende de esas interfaces, no de implementaciones concretas. La presentación consume casos de uso y no accede directamente a la base de datos.

## Componentes principales

| Componente                | Responsabilidad                                                                   | Decisiones       |
| ------------------------- | --------------------------------------------------------------------------------- | ---------------- |
| Pipeline de renderizado   | Único conjunto de reglas de presentación para editor, visualizador y exportadores | ADR-007, ADR-010 |
| Representación canónica   | JSON versionado con `schemaVersion` y referencias a recursos por UUID             | ADR-002          |
| Repositorios              | Acceso a documentos, recursos y migraciones; consultas parametrizadas             | ADR-004          |
| StorageProvider           | Abstracción de almacenamiento de imágenes, firmas y miniaturas                    | ADR-010          |
| Servicio de autenticación | Sesiones, OAuth, hash Argon2id y cookies seguras                                  | ADR-003          |
| Servicio de autorización  | Verificación de propiedad antes de cualquier operación privada                    | ADR-003, ADR-004 |
| Exportadores              | HTML autónomo y PDF con contexto sin JS/red                                       | ADR-007          |
| Importador                | Saneamiento y reconstrucción del JSON canónico                                    | ADR-007          |
| Capa offline              | Borradores IndexedDB por cuenta y resolución por duplicado (aplazado)             | ADR-006          |
| PWA                       | Manifest, service worker y caché del shell                                        | ADR-005          |

Estructura de directorios implementada:

```
src/
  pages/          # páginas y endpoints Astro (presentación)
  components/     # componentes Astro y Svelte (editor, cabecera)
  layouts/        # plantillas de página
  actions/        # acciones del servidor (Astro Actions)
  application/    # casos de uso y validación
  domain/         # entidades, reglas e interfaces
  infrastructure/ # persistencia, almacenamiento, autenticación, PDF
  lib/            # utilidades compartidas (sanitización, renderizado, authz)
  styles/         # design tokens y estilos globales
```

## Evolución futura

La arquitectura prepara, sin implementarlas en el MVP, las siguientes evoluciones:

- **PostgreSQL**: sustituir el repositorio SQLite por una implementación sobre el mismo puerto de dominio; revisar tipos y consultas específicas.
- **Almacenamiento de objetos / S3**: nueva implementación de `StorageProvider` sin tocar la lógica de negocio.
- **Planes y suscripciones**: el modelo de usuario y los casos de uso permiten incorporar límites y funcionalidades por plan.
- **Compartición mediante enlaces**: requeriría tokens independientes y revocables, nunca el UUID del documento como credencial.
- **Colaboración e historial de versiones**: se apoyarían en la representación canónica versionada.

Estas capacidades están **fuera del alcance inicial** y requieren aprobación explícita antes de implementarse.

## Riesgos arquitectónicos

- Acoplamiento accidental entre capas si no se revisa el código.
- Abstracciones prematuras en `StorageProvider`: mantener la interfaz mínima.
- Dependencia de versiones de Astro y Tiptap que evolucionan rápidamente.

## Referencias

- [ADR-010: Monolito modular por capas](../decisions/ADR-010-modular-monolith-architecture.md)
- [Modelo de datos](../database/schema.md)
- [Seguridad](../security/overview.md)
- AGENTS.md, secciones 5, 9 y 19
