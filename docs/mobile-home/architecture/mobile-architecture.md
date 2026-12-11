# Arquitectura móvil

## Estado observado

El feature `home` separa pantalla, hook, servicio y modelos, y reutiliza `@/design-system`. Sin el proyecto raíz no se pueden verificar Expo, Expo Router, navegación, dependencias, compilación ni plataformas.

## Dirección propuesta

- `app/`: rutas delgadas y layouts.
- `src/features/<feature>/presentation`: screens/components.
- `src/features/<feature>/application`: hooks y casos de uso.
- `src/features/<feature>/domain`: modelos y reglas.
- `src/features/<feature>/data`: repositorios y DTOs.
- `src/shared`: cliente HTTP, sesión, errores, analytics.
- `src/design-system`: tokens, primitives y componentes accesibles.

`homeStaticRepository` implementa el contrato `HomeRepository`; los valores actuales son datos estáticos y no deben presentarse como métricas de producción. Una fuente HTTP futura podrá sustituirla en el composition root.

## Reglas

La pantalla no conoce URLs ni detalles de Axios/fetch. Loading, error, empty, stale y retry son estados explícitos. Toda navegación debe tener destino verificable; las acciones `records` y `reports` actualmente no tienen handler.

