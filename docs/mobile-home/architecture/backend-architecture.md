# Arquitectura backend

## Estado y correcciones arquitectónicas propuestas

Conservar el monolito modular NestJS, pero corregir primero el wiring:

1. Registrar `PatientsModule` en `AppModule` y completar su caso de uso/controller.
2. Importar `SessionsModule` en `AnalyticsModule` y definir una sola convención de prefijo (`analytics/sessions` o controller, no ambas).
3. Eliminar providers duplicados de `AuthenticationModule` y `PatientsModule`; consumir `UsersModule` mediante sus exports.
4. Sustituir tipos Prisma en DTOs de entrada por contratos de aplicación.
5. Separar `AuthenticationService` (orquestación) de políticas de identidad y autorización.
6. Introducir `RolesGuard`/decorador de roles y una política explícita para operaciones administrativas.
7. Modelar `Session` o retirar el KPI hasta que exista una fuente de datos documentada.

## Integraciones

`Authenticatable` es un buen port. Debe validar issuer, audience/client, token_use y claims requeridos; la guardia debe devolver un principal mínimo, no una entidad Prisma completa. `Database` debe permanecer detrás de repositories/adapters por módulo.

## Errores y observabilidad

Unificar filtros en un formato estable con `statusCode`, `code`, `message`, `requestId` y `details` seguros. No incluir causas de Prisma/Cognito en respuestas. Añadir logger estructurado, correlation id, health checks y métricas para auth, DB y emergencias.

