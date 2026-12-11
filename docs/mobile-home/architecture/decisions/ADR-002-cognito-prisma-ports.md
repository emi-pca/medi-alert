# ADR-002: Aislar Cognito y Prisma mediante ports

**Estado:** Propuesto  
**Fecha:** 2026-12-10

## Decisión

Conservar `Authenticatable` como port y encapsular Prisma en repositories por módulo. Los casos de uso reciben interfaces y DTOs de aplicación.

## Motivo

La abstracción Cognito ya existe; extender el patrón reduce acoplamiento y hace posible probar auth, autorización y reglas clínicas sin infraestructura real.

