# ADR-001: Astro como framework principal

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura

## Contexto

Documovia es una plataforma de gestión documental que debe entregar documentos HTML responsivos y autónomos, con una interfaz moderna, una PWA instalable y persistencia en SQLite. La Fase 0 requirió comparar frameworks antes de fijar el stack. El propietario manifestó una preferencia inicial por Astro.js, que debe evaluarse críticamente y no adoptarse únicamente por popularidad.

## Problema

Seleccionar un framework principal que sea compatible con renderizado SSR bajo demanda, un editor enriquecido interactivo, autenticación con sesiones en base de datos, generación de PWA y un despliegue sencillo sobre Node, sin introducir dependencias innecesarias ni restricciones comerciales.

## Alternativas

- **Astro 7.5.x** con SSR bajo demanda y adapter `@astrojs/node`, TypeScript estricto y Vite `^8.4.2`. Favorece el envío mínimo de JavaScript al cliente, algo coherente con documentos autónomos y ligeros.
- **SvelteKit 3**: service worker nativo y buena integración con PWA; curva de adopción distinta a la preferencia del propietario.
- **Nuxt 4**: ecosistema maduro, pero acoplado a Vue y con mayor sobrecarga para el caso de uso.
- **Vanilla + Node**: control total, pero requiere construir manualmente enrutado, SSR, hidratación parcial y toolchain, con costo de mantenimiento superior.

## Decisión

Adoptar **Astro 7.5.x** como framework principal, con renderizado SSR bajo demanda y el adapter `@astrojs/node`. Se utiliza TypeScript en modo estricto y Vite `^8.4.2` como herramienta de construcción.

## Justificación

La preferencia del propietario se mantiene tras la evaluación porque Astro satisface los requisitos técnicos: SSR bajo demanda para las rutas autenticadas, islas de interactividad para el editor, compatibilidad con la integración PWA y despliegue Node directo. El envío reducido de JavaScript por defecto refuerza los principios de simplicidad y rendimiento del producto.

## Consecuencias

- Las rutas privadas se sirven mediante SSR; el contenido estático se sirve directamente.
- El editor se integra como componente interactivo (isla) sobre el stack elegido.
- Se requiere el adapter `@astrojs/node` para el entorno de producción.
- La configuración queda centralizada en `astro.config.mjs`.

## Riesgos

- Astro evoluciona rápidamente: las versiones deben fijarse y actualizarse de forma controlada.
- La integración entre el editor, la PWA y SSR debe validarse con pruebas de concepto antes de avanzar en fases posteriores.

## Referencias

- Documentación oficial: https://docs.astro.build
- Registro de versiones: https://registry.npmjs.org/astro
- Historial de decisiones: [índice de ADR](README.md)
