# Estructura de features

No todas las features requieren todas las capas.

- `authentication`: `presentation/screens`; conserva Login, Signup, Recover Password, Recover Code, Recover Success y New Password. No contiene Cognito ni networking.
- `creation`: `presentation/screens`; conserva la pantalla placeholder existente sin inventar un flujo de negocio.
- `onboarding`: `presentation`, `application` y `data`. `WelcomeEntryScreen` decide con `useWelcomeGate` si muestra la bienvenida (primer uso) o lleva al inicio de sesión; el port `WelcomePreferenceRepository` lo implementa `welcomePreferenceStorageRepository` sobre AsyncStorage.
- `home`: `presentation`, `application` y `data`. `HomeRepository` es un port de aplicación; `homeStaticRepository` es una fuente simulada explícita. No se crea un dominio ficticio.
- `emergencies`: solo contiene el adapter visual existente `StatusBadge`; no se inventó una feature de emergencias.

Para crear una nueva capa debe existir un consumidor, una responsabilidad y una prueba que justifiquen la frontera.

