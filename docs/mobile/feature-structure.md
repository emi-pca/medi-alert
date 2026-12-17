# Estructura de features

No todas las features requieren todas las capas.

- `authentication`: `presentation`, `application` y `data`. `LoginScreen` inicia sesión con `useSignIn`, que recibe el port `AuthRepository` y decide si el rol que reporta el servidor coincide con el elegido. `authStaticRepository` simula `POST /sign-in` con cuentas ficticias y el contrato de errores del backend; el repositorio HTTP llega con MAF-58. La sesión también vive aquí: `createSessionManager` recibe el port `SessionRepository` (renovación y usuario actual, simulados por `sessionStaticRepository`) y el `SessionStorage` de `src/core/session`. `SessionExpiredScreen` y la pantalla provisional `SessionActiveScreen` (hasta MAF-17) son de esta feature. Signup, Recover Password, Recover Code, Recover Success y New Password siguen siendo solo de presentación.
- `creation`: `presentation/screens`; conserva la pantalla placeholder existente sin inventar un flujo de negocio.
- `onboarding`: `presentation`, `application` y `data`. `WelcomeEntryScreen` decide con `useWelcomeGate` si muestra la bienvenida (primer uso) o lleva al inicio de sesión; el port `WelcomePreferenceRepository` lo implementa `welcomePreferenceStorageRepository` sobre AsyncStorage.
- `home`: `presentation`, `application` y `data`. `HomeRepository` es un port de aplicación; `homeStaticRepository` es una fuente simulada explícita. No se crea un dominio ficticio.
- `emergencies`: solo contiene el adapter visual existente `StatusBadge`; no se inventó una feature de emergencias.

Para crear una nueva capa debe existir un consumidor, una responsabilidad y una prueba que justifiquen la frontera.

