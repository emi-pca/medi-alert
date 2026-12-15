# Navegación

Los archivos de `app/` conservan las rutas actuales y ahora son entry points delgados. Las pantallas se importan desde el `index.ts` público de cada feature. `RootNavigator` centraliza las opciones globales del Stack y `AppProviders` centraliza providers técnicos.

No se introdujeron route groups, guards, sesiones simuladas ni autorización por roles: todavía no existe un contrato de autenticación móvil que lo justifique. Las URLs actuales se preservan.

La navegación interna existente sigue usando Expo Router para mantener el comportamiento visual actual. Una futura extracción a callbacks/commands de navegación deberá hacerse cuando se definan deep links y flujos autenticados, sin inventar rutas anticipadamente.

La propuesta de grupos de rutas por rol con `Stack.Protected` está en [ADR-003](decisions/ADR-003-role-based-routing.md) (propuesto).
