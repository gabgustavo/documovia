# ADR-005: PWA con @vite-pwa/astro

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de PWA

## Contexto

Documovia debe ser una PWA instalable con Web App Manifest, service worker e iconos derivados del recurso original, sin alterar proporciones ni identidad visual. La privacidad de los documentos debe estar protegida por defecto.

## Problema

Integrar la PWA en Astro de forma mantenible y garantizar que la caché no almacene documentos privados ni respuestas autenticadas.

## Alternativas

- **@vite-pwa/astro 2.0.5**: integración `AstroPWA` en `astro.config.mjs`, manifest y service worker generados desde configuración. Verificado: peer `astro ^5 || ^6 || ^7`, licencia MIT.
- **Service worker manual**: control total, pero mayor riesgo de errores en caché y actualizaciones.
- **Workbox directo**: requiere integración manual con el pipeline de Astro.

## Decisión

Adoptar **@vite-pwa/astro 2.0.5** configurado en `astro.config.mjs` mediante la integración `AstroPWA`, con Web App Manifest y service worker. El precaché se limita al **shell de la aplicación**. **Nunca** se cachearán documentos privados ni respuestas autenticadas. Los iconos se derivan del icono original conservando las proporciones y la identidad visual.

## Justificación

La integración ofrece una configuración declarativa compatible con Astro 7 y licencia MIT, reduce el código manual y centraliza el manifest y el service worker en la configuración existente. La restricción de precaché al shell evita que datos privados persistan en cachés compartidas, alineándose con el principio de privacidad por defecto.

## Consecuencias

- `astro.config.mjs` contiene la configuración de `AstroPWA`, manifest y estrategias de caché.
- Las rutas autenticadas y los recursos privados quedan excluidos explícitamente de las reglas de caché.
- Se generan los iconos PWA, favicon, Apple Touch Icon e iconos maskable a partir del recurso original.
- La estrategia de actualización del service worker queda documentada.

## Riesgos

- Una regla de caché demasiado amplia podría almacenar respuestas autenticadas; debe verificarse mediante pruebas.
- La generación de iconos debe revisarse en modo claro y oscuro para conservar la identidad visual.
- La compatibilidad de versiones debe mantenerse al actualizar Astro.

## Referencias

- @vite-pwa/astro: https://vite-pwa-org.netlify.app/frameworks/astro.html
- Web App Manifest (MDN): https://developer.mozilla.org/en-US/docs/Web/Manifest
- Historial de decisiones: [índice de ADR](README.md)
