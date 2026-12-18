# ADR-003: Better Auth para autenticación

- **Fecha:** 2026-12-18
- **Estado:** Aceptada
- **Decisores:** Propietario del proyecto, agente de Arquitectura, agente de Seguridad

## Contexto

Documovia debe garantizar la privacidad de los documentos mediante autenticación con correo y contraseña y con proveedores OAuth (Google, Facebook y Microsoft, incluidas cuentas Outlook/Hotmail compatibles). Se requieren gestión de sesiones, verificación de correo, recuperación de contraseña, vinculación segura de cuentas y protección contra fuerza bruta.

## Problema

Seleccionar una biblioteca de autenticación madura que evite implementar flujos OAuth y criptografía de contraseñas de forma propia, compatibles con SQLite y con el framework elegido, sin depender de paquetes en estado experimental.

## Alternativas

- **Better Auth 1.7.30** (MIT): sesiones persistibles en base de datos, múltiples proveedores OAuth, rate limiting con almacenamiento en base de datos.
- **Auth.js**: la integración `@auth/astro` es una solicitud de cambio abierta y los paquetes no están listos para producción en el entorno objetivo.
- **Lucia**: oficialmente deprecada.

## Decisión

Adoptar **Better Auth 1.7.30** para autenticación, con las siguientes decisiones de seguridad:

- Sesiones almacenadas en base de datos.
- Hash de contraseñas con **Argon2id nativo** (`Node crypto.argon2`), parámetros `m=19456 KiB`, `t=2`, `p=1`, `nonce` de 16 bytes.
- OAuth con Google, Facebook y **Microsoft Entra ID** usando `issuer common/v2.0`.
- Vinculación de proveedores únicamente mediante correo electrónico verificado.
- Token del proveedor solo si es estrictamente necesario y cifrado en reposo.
- Rate limiting con `storage=database`.
- Cookies con `HttpOnly`, `Secure` y `SameSite` según el contexto.

## Justificación

Better Auth cubre los requisitos funcionales y de seguridad sin recurrir a implementaciones propias de los flujos OAuth. El uso de Argon2id nativo evita dependencias adicionales para el hash de contraseñas. La vinculación por correo verificado y el cifrado de tokens reducen el riesgo de vinculación insegura de cuentas. La decisión descarta alternativas que no son production-ready o están deprecadas.

## Consecuencias

- La entidad `user` y las tablas de sesiones/cuentas son gestionadas por Better Auth; Documovia no redefine su esquema.
- La configuración de autenticación se concentra en un módulo de infraestructura, con secretos inyectados por variables de entorno.
- Las credenciales OAuth y SMTP quedan como prerrequisito de despliegue (bloqueo actual, ver `docs/planning/STATUS.md`).

## Riesgos

- Los flujos OAuth requieren credenciales reales y configuración de URIs de redirección; sin ellas no pueden validarse extremo a extremo.
- Los parámetros de Argon2id deben revisarse frente a la documentación vigente y ajustarse al hardware de despliegue.
- Better Auth evoluciona rápidamente: fijar versión y revisar cambios en cada actualización.

## Referencias

- Better Auth: https://www.better-auth.com
- Node crypto: https://nodejs.org/api/crypto.html
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- Historial de decisiones: [índice de ADR](README.md)
