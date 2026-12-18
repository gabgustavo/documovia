# ADR-006: Edición offline incluida en el MVP

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de PWA

## Contexto

La sección 17 del AGENTS.md indicaba evaluar la viabilidad del funcionamiento offline y reservarlo para fases posteriores si introducía complejidad excesiva. Tras la Fase 0, el propietario aprobó incluir la edición offline en el MVP.

## Problema

Definir un alcance de funcionamiento sin conexión que permita crear y editar documentos sin depender de una sincronización compleja, sin comprometer la privacidad ni provocar pérdida de información por sobrescrituras silenciosas.

## Alternativas

- **Edición offline pospuesta**: reduce el alcance del MVP, pero contradice la decisión aprobada del propietario.
- **Sincronización bidireccional completa**: mayor complejidad y riesgo de conflictos difíciles de resolver.
- **Borradores locales particionados con resolución por duplicado**: permite editar sin conexión sin sobrescribir cambios del servidor.

## Decisión

Incluir la **edición offline en el MVP**:

- Los borradores se almacenan en **IndexedDB**, particionados por cuenta.
- Los datos locales se limpian al cerrar sesión.
- La resolución de conflictos consiste en **duplicar el documento local** y avisar al usuario. **Nunca** se permite la sobrescritura silenciosa.

## Justificación

IndexedDB es la tecnología nativa del navegador para persistencia local, adecuada para borradores. El particionamiento por cuenta y la limpieza al logout evitan fugas de datos privados entre usuarios o sesiones. Duplicar ante un conflicto preserva siempre la información de ambas versiones y cumple el principio de prevención de pérdida de datos, con una complejidad muy inferior a una sincronización bidireccional.

## Consecuencias

- La capa de persistencia local es independiente de SQLite: IndexedDB reside en el navegador y SQLite en el servidor.
- La interfaz debe informar claramente el estado guardado, sin conexión y el resultado de la resolución de conflictos.
- Se requieren pruebas de limpieza de datos al logout y de resolución de conflictos por duplicado.
- El service worker no cachea documentos privados (ver ADR-005); los borradores locales se gestionan exclusivamente en IndexedDB.

## Riesgos

- IndexedDB no es inherentemente seguro: no debe presentarse al usuario como almacenamiento seguro.
- Los cambios de cuenta o sesión deben gestionarse explícitamente para evitar exponer borradores de otro usuario.
- La resolución por duplicado puede generar documentos redundantes; se mitiga con avisos claros al usuario.

## Referencias

- IndexedDB (MDN): https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- AGENTS.md, secciones 17 y 29
- Historial de decisiones: [índice de ADR](README.md)
