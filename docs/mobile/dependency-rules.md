# Reglas de dependencias

1. `app` importa únicamente entry points públicos de `application` y `features`.
2. `application` define ports y compone implementaciones concretas únicamente en `src/application/composition`; los hooks no importan adapters de `data`.
3. `presentation` puede depender de contratos de su feature, Design System y adapters públicos de aplicación.
4. Si aparece un `domain`, no importa React, React Native, Expo, Expo Router, Design System, Application, HTTP, storage ni DTOs externos.
5. `data` implementa ports de `application`; no importa componentes.
6. `design-system` no depende de `application`, `features`, backend, networking ni persistencia.
7. Una feature no importa implementaciones privadas de otra feature.
8. Mobile no importa `apps/backend`, Prisma, Cognito server-side ni sus dependencias runtime.
9. No se introducen dependencias circulares.
10. Los contratos compartidos con backend se incorporarán únicamente mediante API versionada o `packages/contracts` cuando exista una necesidad real.

ESLint aplica restricciones para dominio, application y Design System. `src/architecture/architecture-boundaries.test.js` usa la Compiler API de TypeScript para incluir `app/` y `src/`, resolver aliases e índices, revisar imports y exports estáticos, y verificar imports al backend y ciclos del grafo local. Estas comprobaciones no detectan dependencias dinámicas, resolución runtime externa ni código generado fuera del programa TypeScript.

