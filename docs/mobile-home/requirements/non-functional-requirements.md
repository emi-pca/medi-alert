# Requisitos no funcionales

| Área | Requisito propuesto | Criterio de aceptación |
|---|---|---|
| Seguridad | Validar JWT por issuer/audience/token_use y aplicar RBAC | Tests de claims, estado y rol |
| Privacidad | Minimizar exposición de historia clínica y logs | No PHI en logs/respuestas accidentales |
| Disponibilidad | Health checks separados para API, DB y Cognito | Readiness falla ante dependencia crítica |
| Rendimiento | Consultas paginadas e índices para búsquedas operativas | Presupuesto acordado y medido |
| Operación | Migraciones forward-only y seed idempotente | CI ejecuta migración en DB efímera |
| Calidad | Cobertura de casos de uso críticos | Unitarias + e2e de auth/emergencia |
| UX | Estados loading/error/empty/retry y accesibilidad | Tests de flujo móvil |

