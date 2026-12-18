# ADR-007: Exportación HTML y PDF autónoma

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de Documentos

## Contexto

La exportación es uno de los elementos diferenciadores de Documovia. Los documentos exportados deben funcionar sin conexión, sin depender de la plataforma y conservar estilos, imágenes y firmas. La exportación PDF debe conservar la fidelidad visual razonable y generarse de forma segura.

## Problema

Definir un formato de intercambio autónomo y versionado, y un mecanismo de generación de PDF que no ejecute código del documento ni realice solicitudes de red no autorizadas.

## Alternativas

- **HTML con recursos externos/CDN**: rompe la autonomía y genera dependencia de Documovia.
- **PDF generado desde una única imagen**: pierde texto seleccionable y buscable.
- **Un único `.html` con CSS embebido y recursos en data URI, y PDF con Playwright**: cumple autonomía, fidelidad y seguridad.

## Decisión

Adoptar la exportación autónoma con las siguientes características:

- Un **único archivo `.html`** con CSS embebido, recursos en **data URIs**, **sin scripts** y CSP mediante `meta`.
- Metadatos del formato **falsificables**, por lo que deben **validarse al importar** y no considerarse prueba de autenticidad.
- PDF generado con **Playwright (Apache-2.0)** en un contexto **sin JavaScript ni acceso a red**, formatos **A4 y Carta**, salida etiquetada (_tagged_) con esquema (_outline_), con **timeout y concurrencia limitados**.
- El archivo compartido debe verse correctamente **sin Documovia**.

## Justificación

Un único archivo HTML con recursos embebidos garantiza portabilidad y funcionamiento sin conexión. La ausencia de scripts y la CSP reducen la superficie de XSS en documentos compartidos. Playwright permite renderizar el mismo pipeline de presentación que el visualizador, conservando tipografías y estilos, con controles de seguridad en el contexto de generación. Los metadatos se tratan como información orientativa, no como credencial.

## Consecuencias

- Debe existir un único pipeline de renderizado compartido entre editor, visualizador y exportadores.
- La exportación HTML incluye recursos en Base64 únicamente en el archivo resultante, no como formato de almacenamiento interno.
- La importación trata todo archivo como no confiable: saneamiento con listas de elementos y atributos permitidos y validación de protocolos de URL.
- El usuario debe ser informado de que los archivos exportados quedan fuera de los controles de autenticación de Documovia.

## Riesgos

- Los data URIs incrementan el tamaño del archivo exportado; se requieren límites razonables.
- Playwright consume memoria y requiere limitación de concurrencia y limpieza de recursos temporales.
- No se promete equivalencia visual absoluta entre HTML responsivo y PDF paginado.

## Referencias

- Playwright: https://playwright.dev
- CSP vía meta: https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
- AGENTS.md, secciones 12, 13 y 14
- Historial de decisiones: [índice de ADR](README.md)
