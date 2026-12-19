# Estrategia de pruebas

> **Estado del proyecto:** la estrategia está **implementada**. Hay 60 pruebas unitarias, de integración y de seguridad con Vitest (`tests/unit/`, `tests/security/`) y pruebas de concepto (`tests/poc/`). Las pruebas E2E con Playwright y las de accesibilidad con axe-core se incorporarán en la Fase 6.

La estrategia es proporcional a la complejidad del proyecto e incluye pruebas unitarias, de integración, End-to-End, de seguridad y de accesibilidad. Las herramientas previstas son **Vitest**, **Playwright Test** y **axe-core**.

## Herramientas

| Herramienta                     | Uso previsto                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------- |
| Vitest                          | Pruebas unitarias y de integración de casos de uso, serialización y saneamiento |
| Playwright Test                 | Pruebas E2E de flujos completos y generación/verificación de PDF                |
| axe-core                        | Comprobaciones automatizadas de accesibilidad WCAG 2.2 AA                       |
| Drizzle Kit / SQLite en memoria | Verificación de migraciones y esquema                                           |

## Niveles

- **Unitarias**: dominio, adaptadores del formato documental, validadores y saneamiento.
- **Integración**: casos de uso con persistencia real temporal, autenticación, autorización y `StorageProvider`.
- **E2E**: flujos de usuario sobre navegador: registro, inicio de sesión, CRUD de documentos, editor, importación, exportación y visualizador.
- **Accesibilidad**: navegación por teclado, indicadores de foco, contraste, etiquetas y HTML semántico.
- **Diseño responsivo**: viewport móvil y escritorio; ausencia de desplazamiento horizontal general.

## Escenarios críticos (AGENTS.md §23.1)

Deben verificarse, como mínimo:

1. Un usuario no puede acceder a documentos de otro usuario.
2. Un UUID válido no permite omitir la autorización.
3. Los documentos importados reciben un nuevo UUID.
4. Los identificadores públicos no son consecutivos.
5. Los recursos gráficos privados están protegidos.
6. Los documentos pueden guardarse correctamente.
7. El guardado automático no provoca pérdida de información.
8. Los documentos HTML exportados funcionan sin Internet.
9. Los HTML exportados no dependen de Documovia.
10. Los documentos pueden importarse nuevamente.
11. Las firmas se conservan durante la exportación e importación.
12. Las imágenes se conservan correctamente.
13. Los documentos maliciosos no ejecutan scripts.
14. Los archivos importados no pueden acceder a recursos privados.
15. Los PDF mantienen una fidelidad visual razonable.
16. Los documentos se adaptan a pantallas pequeñas.
17. El cambio de tema no modifica el contenido original.
18. El cierre de sesión gestiona adecuadamente los datos privados.
19. Las migraciones funcionan correctamente.
20. Los backups pueden restaurarse.

Además, conforme a ADR-006: verificar la limpieza de borradores IndexedDB al logout y que un conflicto produce un duplicado con aviso, nunca una sobrescritura silenciosa. Conforme a ADR-005: verificar que el service worker no cachea respuestas autenticadas ni documentos privados.

## Pruebas de concepto (PoC) de la Fase 0

Las PoC de alto riesgo identificadas en la Fase 0 y que deben ejecutarse antes de dar por estables las fases correspondientes:

- Integración de Tiptap con el JSON canónico y el esquema con tablas e imágenes.
- Integración de Better Auth con Astro SSR y sesiones en SQLite.
- Configuración de `@vite-pwa/astro` con precaché restringido al shell.
- Exportación HTML autónoma y lectura sin red.
- Generación de PDF con Playwright sin JS/red y con límites de recursos.
- Resolución de conflictos offline por duplicado.

**Estado:** las PoC de Tiptap (`tests/poc/tiptap-roundtrip.test.ts`) y de exportación PDF (`tests/poc/pdf-export.test.ts`) están ejecutadas y en verde. La PoC de resolución de conflictos offline queda aplazada junto con la edición offline (ADR-006).

## Validaciones antes de integrar una tarea

Lint, formato, tipos, pruebas unitarias, integración, E2E y compilación, según aplique. No se declara superada una prueba no ejecutada. Si no puede ejecutarse, se documenta el motivo. No se ocultan errores ni se desactivan validaciones para conseguir una compilación aparentemente exitosa.

## Criterios de aceptación

Una tarea se considera verificada cuando sus pruebas correspondientes están implementadas, se ejecutan y pasan, y se documenta el resultado. Las pruebas que dependan de credenciales externas (OAuth/SMTP) se marcan como pendientes hasta que las credenciales estén disponibles; no se simulan como superadas.

## Referencias

- AGENTS.md, sección 23
- [ADR-006: Edición offline](../decisions/ADR-006-offline-editing-in-mvp.md)
- [ADR-007: Exportación autónoma](../decisions/ADR-007-standalone-html-and-pdf-export.md)
- [Convenciones de desarrollo](../development/conventions.md)
