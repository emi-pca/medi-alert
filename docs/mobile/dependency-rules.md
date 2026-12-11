# Reglas de dependencias

1. `app` importa únicamente entry points públicos de `application` y `features`.
2. `application` compone implementaciones concretas; no contiene casos de uso de negocio.
3. `presentation` puede depender de contratos de su feature, Design System y adapters públicos de aplicación.
4. `domain` no importa React, React Native, Expo, Expo Router, Design System, HTTP, storage ni DTOs externos.
5. `data` implementa contratos de `domain`; no importa componentes.
6. `design-system` no depende de `application`, `features`, backend, networking ni persistencia.
7. Una feature no importa implementaciones privadas de otra feature.
8. Mobile no importa `apps/backend`, Prisma, Cognito server-side ni sus dependencias runtime.
9. No se introducen dependencias circulares.
10. Los contratos compartidos con backend se incorporarán únicamente mediante API versionada o `packages/contracts` cuando exista una necesidad real.

