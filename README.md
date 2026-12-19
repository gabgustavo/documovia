![Logotipo de Documovia](logo.png)

# Documovia

**Documentos sin límites.** · _Documents without boundaries._

> **Estado del proyecto:** el MVP está **implementado** (Fases 0 a 5 completadas). La Fase 6 — calidad y publicación — está en curso. La edición offline completa está aplazada por complejidad y no bloquea el MVP en línea.

## Qué es Documovia

Documovia es una plataforma multiplataforma de gestión documental que permite crear, editar, administrar, visualizar y compartir documentos **HTML responsivos, autónomos, elegantes y portables**.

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

## Funcionalidades

### Autenticación y privacidad

- Registro e inicio de sesión con correo y contraseña (Argon2id), con Google, Facebook y Microsoft (incluidas cuentas Outlook/Hotmail compatibles) cuando se disponga de credenciales.
- Sesiones en base de datos, verificación de correo, recuperación de contraseña y rate limiting.
- Autorización basada en propiedad: cada operación verifica autenticación, existencia y propiedad del recurso.

### Gestión de documentos

- Administrador con vistas de tabla y cuadrícula, miniaturas reales, búsqueda, ordenamiento y preferencias persistentes.
- Crear, renombrar, duplicar y eliminar documentos con confirmación (y eliminación masiva).
- Identificadores públicos UUID v4 no secuenciales; claves internas nunca expuestas.

### Editor

- Encabezados H1–H6, formatos de texto, alineación, listas, sangrías, interlineado, enlaces, citas y separadores.
- Tablas con inserción y eliminación de filas y columnas, y combinación de celdas (`colspan`/`rowspan`).
- Imágenes redimensionables, alineables y con texto alternativo.
- Firmas manuscritas dibujadas con ratón, pantalla táctil o lápiz digital.
- Guardado manual y automático con indicador de estado.

### Importación, exportación y lectura

- Exportación de un único archivo `.html` autónomo, con CSS embebido y recursos integrados, sin scripts y funcional sin conexión.
- Importación HTML con saneamiento y reconstrucción del documento editable.
- Exportación PDF con formatos A4 y Carta y texto seleccionable.
- Visualizador responsivo y libre de distracciones, con una única flecha de regreso.
- Modos claro, oscuro y automático.
- PWA instalable con service worker, precaché del shell y página offline.

> La edición offline completa (borradores locales con IndexedDB) está **aplazada** por complejidad; no bloquea el MVP en línea.

## Stack tecnológico

| Capa               | Tecnología                                        | Decisión                   |
| ------------------ | ------------------------------------------------- | -------------------------- |
| Framework          | Astro 7.5.x, SSR bajo demanda, `@astrojs/node`    | ADR-001                    |
| Lenguaje           | TypeScript estricto, Vite ^8.4.2                  | ADR-001                    |
| Editor             | Tiptap 3 (MIT), JSON canónico propio versionado   | ADR-002                    |
| Autenticación      | Better Auth 1.7.30 (MIT), Argon2id nativo         | ADR-003                    |
| Persistencia       | SQLite, better-sqlite3 13.2.0, Drizzle ORM 0.45.4 | ADR-004                    |
| PWA                | @vite-pwa/astro 2.0.5                             | ADR-005                    |
| Offline            | IndexedDB por cuenta (aplazado)                   | ADR-006                    |
| Exportación        | HTML autónomo, Playwright (Apache-2.0) para PDF   | ADR-007                    |
| Gestor de paquetes | pnpm con `pnpm-lock.yaml`                         | ADR-009                    |
| Pruebas            | Vitest, Playwright Test, axe-core                 | `docs/testing/strategy.md` |

## Arquitectura

Monolito modular por capas: **presentación → aplicación → dominio ← infraestructura**. El dominio no depende de frameworks ni de persistencia. Existe un único pipeline de renderizado compartido entre editor, visualizador y exportadores, y una interfaz `StorageProvider` preparada para una futura implementación sobre S3.

El detalle está en [`docs/architecture/overview.md`](docs/architecture/overview.md) y las decisiones en [`docs/decisions/README.md`](docs/decisions/README.md).

## Requisitos

- **Node >= 24.7.0** (necesario para `crypto.argon2` nativo).
- **pnpm** como gestor único de paquetes.
- **SQLite >= 3.51.3** para desarrollo y despliegue.
- Credenciales OAuth (Google, Facebook, Microsoft Entra ID) y SMTP para la autenticación completa.

## Desarrollo local

```bash
pnpm install
cp .env.example .env   # rellena los secretos
pnpm db:migrate        # aplica las migraciones
pnpm dev
```

Validaciones:

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm check
pnpm test
pnpm build
```

Los comandos y convenciones se detallan en [`docs/development/conventions.md`](docs/development/conventions.md).

## Configuración

La configuración se realiza mediante variables de entorno (ver `.env.example`): URL base, secreto de sesión, credenciales OAuth, configuración SMTP y rutas de persistencia. Los archivos `.env` están excluidos del repositorio y la aplicación valida la configuración al arrancar.

## Pruebas

Pruebas unitarias, de integración y de seguridad con Vitest (60 tests), y pruebas End-to-End con Playwright Test. La estrategia define veinte escenarios críticos (autorización, UUID, importación y exportación, firmas, imágenes, XSS, PDF, responsividad, temas, migraciones y backups).

Detalle en [`docs/testing/strategy.md`](docs/testing/strategy.md).

## Despliegue

Contenedores Docker multi-etapa, proceso no root, volúmenes persistentes para SQLite y recursos, health checks, HTTPS obligatorio y cabeceras de seguridad. La integración continua con GitHub Actions ejecuta instalación reproducible, lint, formato, tipos, pruebas, compilación y auditoría, **sin despliegue automático** sin aprobación.

```bash
docker compose up --build
```

Detalle en [`docs/deployment/overview.md`](docs/deployment/overview.md) y en [`docs/database/schema.md`](docs/database/schema.md) para backups y restauración.

## Hoja de ruta

| Fase | Nombre                        | Estado     |
| ---- | ----------------------------- | ---------- |
| 0    | Investigación y planificación | Completada |
| 1    | Fundamentos                   | Completada |
| 2    | Administrador de documentos   | Completada |
| 3    | Editor enriquecido            | Completada |
| 4    | Importación y exportación     | Completada |
| 5    | Visualizador y PWA            | Completada |
| 6    | Calidad y publicación         | En curso   |

Detalle en [`docs/planning/ROADMAP.md`](docs/planning/ROADMAP.md), tareas en [`docs/planning/TASKS.md`](docs/planning/TASKS.md) y estado operativo en [`docs/planning/STATUS.md`](docs/planning/STATUS.md).

## Funcionalidades fuera del alcance inicial

No se implementarán sin aprobación explícita: pagos, suscripciones y planes premium, colaboración en tiempo real, compartición pública mediante enlaces, firma digital criptográfica, importación de PDF y DOCX, exportación DOCX, aplicaciones nativas, inteligencia artificial generativa y microservicios.

## Licencia

Documovia es **software propietario**. El texto vigente se encuentra en [`LICENSE.md`](LICENSE.md) y se conserva sin modificaciones. Los componentes de terceros se rigen por sus propias licencias. No se concede permiso para modificar, distribuir, sublicenciar, vender ni explotar comercialmente este software sin autorización escrita previa del titular.

## Contribuciones

Debido a la licencia propietaria, las contribuciones externas no están previstas en este momento. Las solicitudes de licencia comercial o de autorización para contribuir deben dirigirse al titular del copyright. Las normas internas de desarrollo para los agentes del proyecto están en `AGENTS.md`.

---

Documovia — Documentos sin límites.
