# Estrategia de pruebas móvil

- Componentes y contratos del Design System: Jest + React Native Testing Library, con umbral independiente mínimo de 95%.
- Servicios/adapters de feature: pruebas unitarias deterministas junto al módulo; `homeStaticRepository` verifica sus datos simulados.
- Hooks: pruebas de transiciones loading/success/error y sustitución de repositorios cuando se introduzca comportamiento remoto adicional.
- Hooks Home: promesas controladas cubren carga inicial, refresh, latest-request-wins, errores obsoletos, desmontaje, sustitución de repositorio, acciones derivadas y conservación de causas.
- HomeScreen: pruebas de datos, carga inicial fallida, reintento y estado observable.
- Arquitectura: ESLint y `src/architecture/architecture-boundaries.test.js` verifican entry points, imports entre features, dependencia del dominio, ciclos del grafo local y exclusión del catálogo del bundle de producción.
- Integración: se reservará para networking/backend real y no se simula en esta fase.

## Cobertura

La cobertura se mide en dos alcances separados, cada uno con su configuración, su script y su reporte en `apps/mobile/coverage/`:

| Alcance | Qué mide | Configuración | Script | Umbral actual | Meta S4 |
| --- | --- | --- | --- | --- | --- |
| Design System | `src/design-system` (componentes, layouts, tipografía, tokens y tema; sin catálogo) | `jest.config.js` | `npm run test:design-system:coverage --workspace apps/mobile` | 95% en todas las métricas | 95% |
| Lógica móvil | `src/features` y `src/application` | `jest.logic.config.js` | `npm run test:logic:coverage --workspace apps/mobile` | Sentencias 25%, ramas 35%, funciones 20%, líneas 24% | 85% |

Los umbrales de la lógica son pisos tomados de la cobertura medida al crearlos (MAF-12): el estado actual pasa y la cobertura no puede bajar. Cada ticket que agregue pruebas sube los pisos hasta el valor medido, redondeado hacia abajo; MAF-51 lleva la lógica a la meta de 85%. Las rutas de `app/` son entradas delgadas y no se miden.

Las pruebas deben validar comportamiento observable, usar doubles tipados y evitar datos personales o médicos reales. No se ejecuta `db:setup` ni ninguna operación de base de datos.

