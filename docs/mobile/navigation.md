# Navegación

Los archivos de `app/` son entry points delgados. Las pantallas se importan desde el `index.ts` público de cada feature. `RootNavigator` centraliza las opciones globales del Stack y `AppProviders` centraliza providers técnicos.

`SessionGate`, dentro de `RootNavigator`, cubre las rutas con el fondo de la bienvenida mientras se restaura la sesión, muestra «Sin conexión a internet» o «Algo salió mal de nuestro lado» con «Reintentar» si no se pudo restaurar, y muestra «Tu sesión expiró» cuando una renovación es rechazada; su botón lleva a `/login`.

## Grupos por rol

Las rutas siguen [ADR-003](decisions/ADR-003-role-based-routing.md) (aceptado). Los grupos no cambian las URL:

| Grupo | Rutas | Disponible para |
| --- | --- | --- |
| `(public)` | `/` (bienvenida), `/login`, `/signup`, `/recover-password`, `/recover-code`, `/new-password`, `/recover-success` | Sin sesión, también mientras se restaura |
| `(patient)` | `/home`, `/request-help`, `/active-emergency` | Sesión de paciente |
| `(paramedic)` | `/emergencies` | Sesión de paramédico |

`RootNavigator` envuelve cada grupo en `Stack.Protected` y decide con `routeAccess(state)`, una función pura del estado de sesión. Cada grupo tiene un `_layout.tsx` que reexporta `GroupNavigator` desde `@/application`. `/create` queda fuera de los grupos, como pantalla provisional que no está en el diseño.

- Al iniciar sesión, `(public)` deja de existir y el Stack pasa al inicio del rol; el inicio de sesión no redirige por su cuenta y volver atrás no lo muestra.
- Abrir una ruta de otro grupo (por ejemplo, un enlace a `/emergencies` con sesión de paciente) muestra el inicio que corresponde. Una navegación dentro de la app hacia una ruta no disponible no hace nada.
- Cuando la sesión termina o vence, el Stack vuelve a `(public)`. Al tocar «Cerrar sesión» no queda historial privado: volver atrás no muestra el inicio del rol ni otra pantalla privada.
- En web, la barra de direcciones conserva la URL abierta aunque se muestre otro grupo; en iOS y Android no hay barra de direcciones. `redirectTo`, que fijaría el destino, llega con SDK 58.

`/signup` muestra primero el consentimiento informado con `ConsentGate` y monta el formulario solo después de aceptarlo ([`consent.md`](consent.md)). No es una ruta aparte, así que ningún enlace lo salta.

El SOS de `/home` abre `/request-help` con `router.navigate`, que no la abre dos veces si se toca dos veces. Mientras la solicitud se envía no se puede volver atrás, para no perder la respuesta; por eso la ruta desactiva el gesto de volver.

Al enviarla, `/active-emergency` reemplaza a `/request-help`: volver atrás desde la búsqueda lleva al inicio y no cancela nada. Si ya hay una emergencia activa, `/request-help` lleva a ella. La confirmación de cancelar no es una ruta; el botón atrás de Android la cierra.

Las pestañas de cada rol se agregan cuando existan sus pantallas (Historial, Cuenta y Perfil).

La navegación interna existente sigue usando Expo Router para mantener el comportamiento visual actual. Una futura extracción a callbacks/commands de navegación deberá hacerse cuando se definan deep links y flujos autenticados, sin inventar rutas anticipadamente.
