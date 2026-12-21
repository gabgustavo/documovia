# Convenciones de desarrollo

> **Estado del proyecto:** estas convenciones son **vigentes y aprobadas**. El código aún no existe; se aplicarán desde la Fase 1.

## Lenguajes y herramientas

- **TypeScript en modo estricto**. No se desactivan comprobaciones para lograr una compilación aparentemente correcta.
- **JavaScript moderno con módulos ES**. No se usa `var`.
- `const` por defecto; `let` solo cuando sea necesario reasignar.
- `async/await`, _template literals_ y destructuración cuando mejoren la legibilidad.
- _Optional chaining_ y _nullish coalescing_ donde corresponda.
- `unknown` para datos externos; se evita `any` injustificado y las conversiones inseguras.
- APIs obsoletas y dependencias abandonadas: prohibidas sin justificación.
- Gestor único: **pnpm** con `pnpm-lock.yaml` (ADR-009).

## Idioma

- Código, identificadores, nombres de archivos y mensajes de commit: **inglés**.
- Documentación y comunicación con el propietario: **español**.
- La interfaz de usuario será española en la primera versión, sin acoplar textos a la lógica de negocio.
- El contenido creado por el usuario conserva su idioma original.

## Principios de ingeniería

SOLID, DRY, KISS, YAGNI, separación de responsabilidades, composición sobre herencia, bajo acoplamiento y alta cohesión. Evitar funciones excesivamente extensas, responsabilidades múltiples, código muerto, duplicación, valores mágicos y abstracciones prematuras. Comentar solo decisiones no evidentes.

## Estructura y arquitectura

- Monolito modular por capas (ADR-010): `presentation`, `application`, `domain`, `infrastructure`.
- El dominio no depende de frameworks ni de la persistencia; la infraestructura implementa interfaces del dominio.
- Un único pipeline de renderizado para editor, visualizador y exportadores.
- Un único gestor de paquetes y lockfile.
- Configuración mediante variables de entorno, con `.env.example` sin secretos.

## Seguridad aplicada al código

- Validar entradas en el servidor; consultas parametrizadas.
- Sanear HTML con DOMPurify + jsdom antes de persistir o renderizar.
- Autorización por recurso en cada caso de uso; 404 para recursos inaccesibles.
- No registrar contraseñas, tokens ni contenido privado.
- No incluir secretos en repositorio, documentación ni imágenes Docker.
- Mantener dependencias actualizadas y revisar licencias al añadir una dependencia (ver ADR-002, ADR-003).

## Commits

- **Conventional Commits**, en inglés, pequeños y atómicos.
- Ejemplos: `feat(auth): add Google authentication`, `fix(import): sanitize imported HTML`, `docs: update architecture overview`.
- No usar `git add .` indiscriminadamente: revisar los cambios y añadir solo los paths de la tarea.
- No realizar commits vacíos ni de tareas incompletas presentadas como terminadas.
- No force push, reset destructivo, reescritura de historial compartido ni publicación remota sin autorización.

## Versionado

- Versionado Semántico (`MAYOR.MENOR.PARCHE`); durante `0.x` los cambios incompatibles suben el `MENOR`.
- El campo `version` de `package.json` es la fuente de la versión actual.
- Todo cambio relevante se registra en `CHANGELOG.md` (secciones `Added`, `Changed`, `Fixed`, `Removed` y `Security`, formato Keep a Changelog).
- Al preparar una liberación: mover `[Unreleased]` a una entrada con versión y fecha, actualizar `package.json` y los enlaces de comparación del changelog.

## Flujo de trabajo de una tarea

1. Analizar la tarea y revisar el estado de Git y la documentación existente.
2. Identificar dependencias y definir el alcance.
3. Asignar el agente responsable.
4. Implementar los cambios.
5. Ejecutar validaciones: lint, formato, tipos, pruebas y compilación.
6. Revisar seguridad y calidad.
7. Corregir problemas y actualizar documentación.
8. Realizar un commit coherente e informar al orquestador.

Cada tarea se define con identificador, objetivo, contexto, requisitos, dependencias, alcance, archivos afectados, restricciones, criterios de aceptación, pruebas requeridas y entregables. Ver `docs/planning/TASKS.md`.

## Validaciones obligatorias antes de integrar

Lint, comprobación de formato, verificación de tipos, pruebas unitarias, pruebas de integración, pruebas E2E y compilación, según corresponda. No declarar aprobada una prueba que no se ejecutó; documentar el motivo si no puede ejecutarse. No ocultar errores ni desactivar validaciones.

## Definición de tarea terminada

Cumple requisitos y criterios de aceptación; código funcional y mantenible; sin vulnerabilidades conocidas sin gestionar; sin errores de compilación; supera validaciones; incluye pruebas y documentación cuando corresponda; sin secretos ni código de depuración; sin dependencias injustificadas; revisada según su riesgo; con commit coherente cuando hay cambios; resultado informado al orquestador.

No se usan datos simulados como sustituto silencioso de funcionalidad real. Si se usa un mock, se identifica y limita explícitamente al contexto correspondiente.

## Referencias

- AGENTS.md, secciones 20, 22, 23 y 24
- [Estrategia de pruebas](../testing/strategy.md)
- [Planificación de tareas](../planning/TASKS.md)
- [ADR-009: pnpm](../decisions/ADR-009-pnpm-as-package-manager.md)
