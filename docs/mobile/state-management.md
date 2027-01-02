# Estado

| Tipo de estado | Solución actual | Propietario |
|---|---|---|
| Campo, modal y selección de pantalla | `useState` | pantalla de autenticación |
| Temporizador de código | `useState` + `useEffect` | Recover Code |
| Ubicación del dispositivo y lo que la impide | hook `useDeviceLocation` + `LocationState`; solo en memoria, nunca en logs | feature Location / application |
| Perfil médico del inicio (`loading`, `success`, `error`) | hook `usePatientHome` + `LoadState`; solo en memoria | feature Patient / application |
| Solicitud de ayuda (`idle`, `sending`, `failed` con el motivo y si está reintentando, `sent`) | hook `useEmergencyRequest` + `EmergencyRequestState`; solo en memoria, nunca en logs | feature Emergencies / application |
| Emergencia activa (`loading`, `unavailable`, `none`, `active` con o sin `outdated`) y espera cumplida | hook `useActiveEmergency` + `ActiveEmergencyState`; consulta cada 5 s con la app abierta | feature Emergencies / application |
| Cancelación (`idle`, `cancelling`, `failed`, `cancelled`) | hook `useCancelEmergency` + `CancellationState` | feature Emergencies / application |
| Disponibilidad del paramédico (`loading`, `loadFailed` con el motivo, `ready` con el valor, si se está guardando y por qué falló el último cambio) | hook `useAvailability` + `AvailabilityState`; el cambio se ve de inmediato y se deshace si el servidor no lo registra; solo en memoria | feature Paramedic / application |
| Navegación | Expo Router | Application / rutas |
| Sesión (`restoring`, `unavailable` con el motivo y si está reintentando, `anonymous` con o sin `expired`, `authenticated` con el usuario y su rol) | `createSessionManager` + `SessionProvider` / `useSession` | feature Authentication / application, compartido desde `src/application/providers` |
| Estado remoto | No implementado | fase de integración |
| Bienvenida ya vista (`checking`, `show`, `skip`) | hook `useWelcomeGate` + `WelcomePreferenceRepository` | feature Onboarding / application |
| Estado persistido | La bandera de bienvenida en AsyncStorage (`medialert.onboarding.welcomeSeen = "1"`), sin datos personales; `idToken` y `refreshToken` en SecureStore (`medialert.session.*`), solo en el dispositivo | feature Onboarding / data; `src/core/session` |
| Estado global | Solo la sesión, con un Context y `useSyncExternalStore` | `src/application/providers` |

No se introducen Redux, Zustand ni TanStack Query. El inicio del paciente usa un estado discriminado por dato; la implementación remota futura sustituirá únicamente los ports en la composición.

La sesión sigue [ADR-002](decisions/ADR-002-session-storage.md) (aceptado). `createSessionManager` no depende de React: guarda el token de acceso solo en memoria, renueva con una sola promesa compartida y descarta renovaciones que terminan después de un nuevo inicio de sesión. Si al abrir la app falla la conexión o el servidor, el estado es `unavailable` y `retryRestore` lo intenta de nuevo ([ADR-004](decisions/ADR-004-session-restore-retry.md)). Los tokens renovados se guardan antes de pedir el usuario, para que un reintento no use un token ya rotado. `SessionProvider` restaura la sesión al montar y expone el estado con `useSession`. En web no existe SecureStore: la sesión vive en memoria y se pierde al recargar.
