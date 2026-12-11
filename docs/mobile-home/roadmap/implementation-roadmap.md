# Roadmap de implementación

## Fase 0 — Baseline y wiring (P0)

- Registrar módulos, resolver ruta analytics y eliminar providers duplicados.
- Confirmar schema/migración y decidir el modelo `Session`.
- Añadir build/lint/tests reproducibles y health check.
- Aceptación: bootstrap sin errores, rutas listadas y migración validada en DB efímera.

## Fase 1 — Identidad y usuarios (P0/P1)

- Corregir refresh, rollback/idempotencia de signup, estado y RBAC.
- Normalizar respuestas y errores; proteger operaciones administrativas.
- Aceptación: e2e de todos los flujos y matriz de permisos.

## Fase 2 — Paciente y emergencia (P1)

- Completar pacientes, historia clínica y ciclo de emergencia con transiciones explícitas.
- Implementar endpoints y contratos mobile.
- Aceptación: crear/actualizar/consultar emergencia por actor y auditoría de acceso.

## Fase 3 — Dispatch, flota y notificaciones (P1)

- Implementar asignación de empresa/ambulancia/paramédico y notificaciones.
- Aceptación: flujo completo con estados idempotentes y pruebas de concurrencia básica.

## Fase 4 — Mobile y design system (P1/P2)

- Obtener referencias completas del prototipo, inventariar pantallas y conectar Home a API real.
- Aceptación: navegación, estados de UI, accesibilidad y builds iOS/Android verificadas.

## Fase 5 — Hardening (P1/P2)

- Observabilidad, rate limiting, threat model, backups, rendimiento y documentación operativa.
- Aceptación: checklist de release y métricas mínimas definidas.

