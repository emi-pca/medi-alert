# Navegación

Los archivos de `app/` conservan las rutas actuales y ahora son entry points delgados. Las pantallas se importan desde el `index.ts` público de cada feature. `RootNavigator` centraliza las opciones globales del Stack y `AppProviders` centraliza providers técnicos.

`SessionGate`, dentro de `RootNavigator`, cubre las rutas con el fondo de la bienvenida mientras se restaura la sesión y muestra «Tu sesión expiró» cuando una renovación es rechazada; su botón lleva a `/login`.

Hasta que MAF-17 agregue los grupos por rol con `Stack.Protected` ([ADR-003](decisions/ADR-003-role-based-routing.md)), la protección es provisional y vive en las entradas de `app/`: con sesión, `/` y `/login` redirigen a `/session` («Sesión activa»); sin sesión, `/session` redirige a `/login`. Las redirecciones reemplazan la entrada del historial, así que volver atrás no muestra el inicio de sesión con la sesión abierta. Las demás URLs se preservan.

La navegación interna existente sigue usando Expo Router para mantener el comportamiento visual actual. Una futura extracción a callbacks/commands de navegación deberá hacerse cuando se definan deep links y flujos autenticados, sin inventar rutas anticipadamente.

La propuesta de grupos de rutas por rol con `Stack.Protected` está en ADR-003 (propuesto).
