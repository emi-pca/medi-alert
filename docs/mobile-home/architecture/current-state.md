# MediAlert — Estado actual

Fecha de auditoría: 2026-12-10. Alcance: feature `home` disponible localmente y `medi-alert-api.zip`. No se modificó código de producción.

## Evidencia disponible

- Frontend local: solo `services/homeService.ts`, `hooks/useHome.ts`, `components/MetricCard.tsx`, `screens/HomeScreen.tsx` y `models/HomeModels.ts`; no hay `package.json`, Expo Router, configuración TS ni pruebas en este workspace.
- Backend: NestJS 11, Prisma 7, PostgreSQL, Cognito, i18n, módulos `authentication`, `users`, `patients` y `analytics`.
- Documentación: un PDF de proyecto de grado de 58 páginas y un diagrama ER. Las URLs de GitHub y Magic Patterns no fueron accesibles desde el entorno, por lo que no se consideran evidencia verificada.

## Arquitectura observada

El backend es un monolito modular con dos capas de integración (`auth` y `database`) y módulos por capacidad. La aplicación configura `ValidationPipe`, i18n, un filtro global de base de datos y el ciclo de vida de Prisma. Cognito está detrás de una abstracción `Authenticatable`.

La separación es útil como punto de partida, pero todavía mezcla DTOs con tipos Prisma, duplica providers entre módulos y deja módulos funcionales sin registrar.

## Hallazgos prioritarios

| ID | Prioridad | Hallazgo | Evidencia | Impacto |
|---|---|---|---|---|
| BE-01 | P0 | `PatientsModule` no está importado en `AppModule`; su controller además está vacío. | `src/modules/app/app.module.ts`, `src/modules/patients/controller/patient.controller.ts` | No existe flujo HTTP de pacientes operativo. |
| BE-02 | P0 | `AnalyticsModule` registra un router para `SessionsModule`, pero no importa `SessionsModule`. | `src/modules/analytics/analytics.module.ts` | El árbol de DI/rutas puede no instanciar el controller. |
| BE-03 | P0 | KPI consulta `"sessions"`, tabla que no aparece en `schema.prisma` ni en la migración inicial. | `kpis.service.ts:35-51`, schema/migration | Endpoint roto o dependiente de una tabla externa no documentada. |
| BE-04 | P0 | No hay pruebas `*.spec.ts` ni e2e en el ZIP. | búsqueda completa del archive | No hay red de regresión para autenticación, usuarios ni datos clínicos. |
| BE-05 | P1 | `AuthenticatorGuard` valida token y existencia, pero no estado activo ni rol; no hay `RolesGuard`. | `users/guards/authenticator.guard.ts` | Cualquier usuario autenticado puede alcanzar endpoints protegidos. |
| BE-06 | P1 | `PATCH users/status` permite al usuario autenticado cambiar su propio estado. | `user.controller.ts:109-120` | Riesgo de autorización y de bloquear/reactivar cuentas indebidamente. |
| BE-07 | P1 | `refreshToken` decodifica `idToken`, pero no verifica usuario/estado como describe el comentario. | `authentication.service.ts:206-214` | Contrato documentado y comportamiento real divergen. |
| BE-08 | P1 | El alta persiste usuario antes de Cognito; el comentario promete rollback, pero no hay rollback. | `authentication.service.ts:304-314` | Usuarios huérfanos si Cognito falla. |
| BE-09 | P1 | `GET users/phone/registered` recibe payload en `@Body()`. | `user.controller.ts:72-79` | Semántica HTTP y compatibilidad con clientes son frágiles. |
| BE-10 | P2 | Tabla/modelo `Vehicle` usa mayúscula mientras el resto usa minúscula. | schema/migration | Inconsistencia SQL y riesgo de errores entre entornos. |

## Estado de implementación

- Completo/parcial: autenticación Cognito, CRUD parcial de perfil, repositorio de usuarios, seeders base e i18n.
- Desconectado: pacientes; analítica/sesiones; `src/modules/permissions` solo aparece como directorio sin implementación observable; emergencias, notificaciones, ambulancias y pagos existen en el modelo, no en endpoints.
- No verificable: frontend completo, pantallas de Magic Patterns, compatibilidad iOS/Android y requisitos del documento de grado, por falta de repositorio raíz/referencia accesible.

