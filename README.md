![Logotipo de Documovia](logo.png)

# Documovia

**Documentos sin límites.** · _Documents without boundaries._

> **Estado del proyecto:** Documovia se encuentra en fase de **planificación y fundamentos**. La arquitectura y las decisiones técnicas están aprobadas, pero **ninguna funcionalidad del producto está implementada todavía**. Todo lo descrito más abajo como «planificado» corresponde al alcance aprobado, no a código existente.

## Qué es Documovia

Documovia es una plataforma multiplataforma de gestión documental que permitirá crear, editar, administrar, visualizar y compartir documentos **HTML responsivos, autónomos, elegantes y portables**.

## El problema que resuelve

Los documentos tradicionales, especialmente los PDF, tienen dimensiones fijas. En pantallas pequeñas obligan a ampliar el contenido y a desplazarse horizontal y verticalmente para leer. Documovia propone documentos que se adaptan a cualquier tamaño de pantalla, manteniendo el control y la portabilidad del contenido por parte del usuario.

## Propuesta de valor

- Documentos adaptables a cualquier dispositivo.
- Archivos HTML autónomos, sin dependencia de Documovia.
- Portabilidad e independencia de la plataforma.
- Edición enriquecida similar a un procesador de texto.
- Inserción de firmas manuscritas.
- Exportación a HTML y PDF.
- Importación segura de documentos HTML.
- Privacidad habilitada por defecto.
- Experiencia de lectura libre de distracciones.

## Funcionalidades planificadas

> **Ninguna de estas funcionalidades está implementada actualmente.**

### Autenticación y privacidad

- Registro e inicio de sesión con correo y contraseña, Google, Facebook y Microsoft (incluidas cuentas Outlook/Hotmail compatibles).
- Sesiones en base de datos, Argon2id, verificación de correo, recuperación de contraseña y rate limiting.
- Autorización basada en propiedad: cada operación verifica autenticación, existencia y propiedad del recurso.

### Gestión de documentos

- Administrador con vistas de tabla y cuadrícula, miniaturas reales, búsqueda, ordenamiento y preferencias persistentes.
- Crear, renombrar, duplicar y eliminar documentos con confirmación.
- Identificadores públicos UUID v4 no secuenciales; claves internas nunca expuestas.

### Editor

- Encabezados H1–H6, formatos de texto, alineación, listas, sangrías, interlineado, enlaces, citas y separadores.
- Tablas con inserción y eliminación de filas y columnas.
- Imágenes redimensionables, alineables y con texto alternativo.
- Firmas manuscritas dibujadas con ratón, pantalla táctil o lápiz digital.
- Guardado manual y automático con indicador de estado.

### Importación, exportación y lectura

- Exportación de un único archivo `.html` autónomo, con CSS embebido y recursos integrados, sin scripts y funcional sin conexión.
- Importación HTML con saneamiento y reconstrucción del documento editable.
- Exportación PDF con formatos A4 y Carta y texto seleccionable.
- Visualizador responsivo y libre de distracciones, con una única flecha de regreso.
- Modos claro, oscuro y automático.
- PWA instalable, con edición offline mediante borradores locales.

## Stack tecnológico

| Capa               | Tecnología                                        | Decisión                   |
| ------------------ | ------------------------------------------------- | -------------------------- |
| Framework          | Astro 7.5.x, SSR bajo demanda, `@astrojs/node`    | ADR-001                    |
| Lenguaje           | TypeScript estricto, Vite ^8.4.2                  | ADR-001                    |
| Editor             | Tiptap 3 (MIT), JSON canónico propio versionado   | ADR-002                    |
| Autenticación      | Better Auth 1.7.30 (MIT), Argon2id nativo         | ADR-003                    |
| Persistencia       | SQLite, better-sqlite3 13.2.0, Drizzle ORM 0.45.4 | ADR-004                    |
| PWA                | @vite-pwa/astro 2.0.5                             | ADR-005                    |
| Offline            | IndexedDB por cuenta                              | ADR-006                    |
| Exportación        | HTML autónomo, Playwright (Apache-2.0) para PDF   | ADR-007                    |
| Gestor de paquetes | pnpm con `pnpm-lock.yaml`                         | ADR-009                    |
| Pruebas            | Vitest, Playwright Test, axe-core (planificado)   | `docs/testing/strategy.md` |

## Arquitectura

Monolito modular por capas: **presentación → aplicación → dominio ← infraestructura**. El dominio no depende de frameworks ni de persistencia. Existe un único pipeline de renderizado compartido entre editor, visualizador y exportadores, y una interfaz `StorageProvider` preparada para una futura implementación sobre S3.

El detalle está en [`docs/architecture/overview.md`](docs/architecture/overview.md) y las decisiones en [`docs/decisions/README.md`](docs/decisions/README.md).

## Requisitos

- **Node >= 22.23.4** (necesario para `crypto.argon2` nativo).
- **pnpm** como gestor único de paquetes.
- **SQLite >= 3.51.3** para desarrollo y despliegue.
- Credenciales OAuth (Google, Facebook, Microsoft Entra ID) y SMTP para la autenticación completa.

## Desarrollo local (planificado)

El proyecto aún no está inicializado. Una vez completada la Fase 1, el flujo será:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

Los comandos y convenciones se detallan en [`docs/development/conventions.md`](docs/development/conventions.md).

## Configuración (planificada)

La configuración se realiza mediante variables de entorno. Se creará un archivo `.env.example` sin secretos reales; los archivos `.env` estarán excluidos del repositorio. Entre las variables previstas se encuentran la URL base, el secreto de sesión, las credenciales de los proveedores OAuth, la configuración SMTP y la ruta de persistencia. La aplicación validará la configuración al arrancar.

## Pruebas (planificadas)

La estrategia incluye pruebas unitarias y de integración con Vitest, pruebas End-to-End con Playwright Test y accesibilidad con axe-core, con veinte escenarios críticos definidos (autorización, UUID, importación y exportación, firmas, imágenes, XSS, PDF, responsividad, temas, migraciones y backups).

Detalle en [`docs/testing/strategy.md`](docs/testing/strategy.md). **No se ha ejecutado ninguna prueba porque todavía no existe código.**

## Despliegue (planificado)

Contenedores Docker multi-etapa, proceso no root, volúmenes persistentes para SQLite y recursos, health checks, HTTPS obligatorio y cabeceras de seguridad. La integración continua con GitHub Actions ejecutará instalación reproducible, lint, formato, tipos, pruebas, compilación y auditoría, **sin despliegue automático** sin aprobación.

Detalle en [`docs/deployment/overview.md`](docs/deployment/overview.md) y en [`docs/database/schema.md`](docs/database/schema.md) para backups y restauración.

## Hoja de ruta

| Fase | Nombre                        | Estado                      |
| ---- | ----------------------------- | --------------------------- |
| 0    | Investigación y planificación | Completada                  |
| 1    | Fundamentos                   | En progreso (planificación) |
| 2    | Administrador de documentos   | Pendiente                   |
| 3    | Editor enriquecido            | Pendiente                   |
| 4    | Importación y exportación     | Pendiente                   |
| 5    | Visualizador y PWA            | Pendiente                   |
| 6    | Calidad y publicación         | Pendiente                   |

Detalle en [`docs/planning/ROADMAP.md`](docs/planning/ROADMAP.md), tareas en [`docs/planning/TASKS.md`](docs/planning/TASKS.md) y estado operativo en [`docs/planning/STATUS.md`](docs/planning/STATUS.md).

## Funcionalidades fuera del alcance inicial

No se implementarán sin aprobación explícita: pagos, suscripciones y planes premium, colaboración en tiempo real, compartición pública mediante enlaces, firma digital criptográfica, importación de PDF y DOCX, exportación DOCX, aplicaciones nativas, inteligencia artificial generativa y microservicios.

## Licencia

Documovia es **software propietario**. El texto vigente se encuentra en [`LICENSE.md`](LICENSE.md) y se conserva sin modificaciones. Los componentes de terceros se rigen por sus propias licencias. No se concede permiso para modificar, distribuir, sublicenciar, vender ni explotar comercialmente este software sin autorización escrita previa del titular.

## Contribuciones

Debido a la licencia propietaria, las contribuciones externas no están previstas en este momento. Las solicitudes de licencia comercial o de autorización para contribuir deben dirigirse al titular del copyright. Las normas internas de desarrollo para los agentes del proyecto están en `AGENTS.md`.

---

Documovia — Documentos sin límites.
