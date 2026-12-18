# ADR-009: pnpm como gestor único de paquetes

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de DevOps

## Contexto

El proyecto necesita un gestor de paquetes único, un lockfile reproducible y comandos consistentes entre desarrollo local, CI y despliegue, evitando mezclar ecosistemas.

## Problema

Unificar la instalación de dependencias y los scripts del proyecto en un solo gestor que sea eficiente y tenga soporte en el entorno de Node y Astro.

## Alternativas

- **npm**: ampliamente disponible, pero con mayor consumo de espacio y sin la eficiencia de enlaces de pnpm.
- **yarn**: ecosistema maduro, pero añadiría un tercer lockfile a la historia del repositorio.
- **pnpm**: eficiente en disco y dependencias, con `pnpm-lock.yaml` reproducible.

## Decisión

Adoptar **pnpm** como gestor único de paquetes, con `pnpm-lock.yaml` como lockfile versionado. Toda la documentación y la CI utilizarán comandos `pnpm`. El gestor no se cambiará sin justificación y aprobación.

## Justificación

pnpm reduce la duplicación de dependencias y produce instalaciones reproducibles mediante su lockfile. Un único gestor evita estados inconsistentes entre entornos y simplifica la automatización. La decisión es coherente con el requisito del AGENTS.md de mantener un solo gestor y su lockfile correspondiente.

## Consecuencias

- Los scripts y la documentación usan `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm test` y `pnpm lint`.
- `pnpm-lock.yaml` se versiona; no se generan lockfiles de otros gestores.
- La CI configura pnpm antes de instalar dependencias.

## Riesgos

- La ausencia del lockfile o su desactualización puede romper la reproducibilidad; debe validarse en CI.
- Los comandos deben documentarse de forma clara para colaboradores que provengan de otros gestores.

## Referencias

- pnpm: https://pnpm.io
- AGENTS.md, sección 20.4
- Historial de decisiones: [índice de ADR](README.md)
