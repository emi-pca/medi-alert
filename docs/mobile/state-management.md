# Estado

| Tipo de estado | Solución actual | Propietario |
|---|---|---|
| Campo, modal y selección de pantalla | `useState` | pantalla de autenticación |
| Temporizador de código | `useState` + `useEffect` | Recover Code |
| Métricas, loading, error y refresh de Home | hook `useHome` + `HomeLoadState` | feature Home / application |
| Navegación | Expo Router | Application / rutas |
| Estado remoto | No implementado | fase de integración |
| Bienvenida ya vista (`checking`, `show`, `skip`) | hook `useWelcomeGate` + `WelcomePreferenceRepository` | feature Onboarding / application |
| Estado persistido | Solo la bandera de bienvenida en AsyncStorage (`medialert.onboarding.welcomeSeen = "1"`), sin datos personales | feature Onboarding / data |
| Estado global | No existe consumidor real | no se crea infraestructura |

No se introducen Redux, Zustand, TanStack Query, Context global ni múltiples flags globales. Home usa un estado discriminado y conserva las métricas durante refresh; la implementación remota futura sustituirá únicamente el port en la composición.

La propuesta del estado de sesión (`SessionProvider` con estado discriminado) está en [ADR-002](decisions/ADR-002-session-storage.md) (propuesto).
