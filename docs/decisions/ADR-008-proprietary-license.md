# ADR-008: Licencia propietaria existente

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto

## Contexto

El repositorio contiene `LICENSE.md` con una licencia propietaria redactada por el propietario. La Fase 0 evaluó la conveniencia de seleccionar una licencia de código abierto. Un repositorio público no implica automáticamente que el software sea de código abierto.

## Problema

Decidir si se modifica la licencia existente para ajustarla a una licencia estándar de código abierto o si se conserva tal cual.

## Alternativas

- **Adoptar una licencia OSI** (MIT, Apache-2.0, GPL): facilitaría contribuciones externas, pero contradice la decisión del propietario y el texto vigente.
- **Modificar el texto existente**: requiere autorización explícita y no fue solicitado.
- **Conservar `LICENSE.md` sin cambios**: respeta la voluntad del propietario y mantiene la coherencia documental.

## Decisión

Conservar la **licencia propietaria existente** (`LICENSE.md`) **sin modificaciones**. Toda la documentación hará referencia a ella y reflejará que el proyecto es software propietario, con posibles acuerdos de licencia comercial independientes.

## Justificación

La licencia ya fue establecida por el propietario y no existe autorización para modificarla. La documentación debe describir fielmente el estado legal del proyecto sin inventar condiciones ni sugerir que el código es de código abierto.

## Consecuencias

- `LICENSE.md` no se modifica en esta entrega ni en tareas posteriores sin aprobación.
- El README indica claramente que el software es propietario y distingue las licencias de terceros componentes.
- Las decisiones sobre licenciamiento comercial futuro requieren aprobación explícita del propietario.

## Riesgos

- La licencia propietaria puede desincentivar contribuciones externas; se mitigó documentando claramente la política de contribuciones.
- La compatibilidad con dependencias de terceros debe revisarse en cada incorporación (ver ADR-002 y ADR-003).

## Referencias

- `LICENSE.md` (raíz del repositorio)
- AGENTS.md, sección 25.1
- Historial de decisiones: [índice de ADR](README.md)
