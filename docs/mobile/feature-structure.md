# Estructura de features

No todas las features requieren todas las capas.

- `authentication`: `presentation`, `application` y `data`. `LoginScreen` inicia sesión con `useSignIn`, que recibe el port `AuthRepository` y decide si el rol que reporta el servidor coincide con el elegido. `authStaticRepository` simula `POST /sign-in` con cuentas ficticias y el contrato de errores del backend; el repositorio HTTP llega con MAF-58. La sesión también vive aquí: `createSessionManager` recibe el port `SessionRepository` (renovación, usuario actual y revocación, simulados por `sessionStaticRepository`) y el `SessionStorage` de `src/core/session`. `SessionExpiredScreen` también es de esta feature. Signup, Recover Password, Recover Code, Recover Success y New Password siguen siendo solo de presentación.
- `consent`: `presentation`, `application` y `data`. `ConsentGate` no monta las pantallas que recolectan datos personales hasta que `useConsent` recibe la confirmación del port `ConsentRepository`; `consentStaticRepository` simula el servidor. Ver [`consent.md`](consent.md).
- `creation`: `presentation/screens`; conserva la pantalla placeholder existente sin inventar un flujo de negocio.
- `failures`: `application` y `presentation`. `ServiceFailureScreen` muestra los estados sin conexión y error del servidor que comparten todas las features, y `useEmergencyCall` abre la línea 123, con `EmergencyCallFailedToast` si el dispositivo no puede llamar. No tiene `data`: recibe el motivo ya traducido.
- `onboarding`: `presentation`, `application` y `data`. `WelcomeEntryScreen` decide con `useWelcomeGate` si muestra la bienvenida (primer uso) o lleva al inicio de sesión; el port `WelcomePreferenceRepository` lo implementa `welcomePreferenceStorageRepository` sobre AsyncStorage.
- `home`: `presentation`, `application` y `data`. `HomeRepository` es un port de aplicación; `homeStaticRepository` es una fuente simulada explícita. No se crea un dominio ficticio.
- `patient`: solo `presentation`. `PatientHomeScreen` saluda por el nombre y tiene «Cerrar sesión», que recibe como `onSignOut` desde la ruta y pasa a Cuenta con MAF-46; el SOS, la ubicación y el perfil médico llegan con MAF-22.
- `paramedic`: solo `presentation`. `ParamedicHomeScreen` muestra el título «Emergencias» y tiene «Cerrar sesión», que pasa a Perfil con MAF-47; la disponibilidad y el listado llegan con MAF-26 y MAF-28.
- `emergencies`: solo contiene el adapter visual existente `StatusBadge`; no se inventó una feature de emergencias.

Para crear una nueva capa debe existir un consumidor, una responsabilidad y una prueba que justifiquen la frontera.

