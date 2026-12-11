# MediAlert — Arquitectura objetivo

## Decisión de alto nivel

Adoptar un monorepo con un monolito modular NestJS y una aplicación móvil Expo/React Native. No se recomienda microservicios en esta fase: el dominio aún está en consolidación y las fronteras no tienen contratos ni pruebas suficientes.

```text
apps/
  mobile/        Expo Router, features, design-system
  api/           NestJS modular monolith
packages/
  contracts/     DTOs/esquemas compartidos solo si reducen drift
  config/        reglas TS/ESLint comunes
infra/           IaC, entornos y observabilidad
docs/            ADRs, requisitos, API, pruebas
```

## Backend

Cada módulo debe exponer controller (transporte), application service (casos de uso), dominio mínimo y ports; Prisma/Cognito viven únicamente en adapters de infraestructura. Los módulos importan otros módulos por contratos exportados, nunca por rutas internas de implementación.

Módulos iniciales: `identity`, `users`, `patients`, `emergencies`, `dispatch`, `fleet`, `notifications`, `analytics`. `auth` y `database` son integraciones compartidas, no dominios.

## Mobile

Organizar por feature: `presentation`, `application`, `domain`, `data`, `infrastructure`. Expo Router se limita a composición de rutas; los hooks consumen casos de uso, no servicios HTTP directamente. El design system concentra tokens y componentes accesibles.

## Flujo clínico mínimo

`Paciente crea emergencia -> emergencia queda PENDING -> dispatch asigna empresa/ambulancia -> paramédico acepta -> seguimiento/estado -> cierre -> historial y notificación`.

Los estados, transiciones y permisos deben estar en contrato antes de implementar pantallas.

