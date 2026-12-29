# Inyección de dependencias

La estrategia actual es explícita y pequeña:

- el port `HomeRepository` se define en `features/home/application/ports` porque Home todavía no tiene reglas de dominio reales;
- implementaciones como `homeStaticRepository` viven en `data`;
- `useHome(repository)` recibe la dependencia obligatoriamente;
- `application/composition/mobileDependencies.ts` selecciona la implementación estática en la frontera de composición;
- `WelcomePreferenceRepository` (feature Onboarding) sigue el mismo patrón: `app/index.tsx` entrega a `WelcomeEntryScreen` la implementación elegida en `mobileDependencies`;
- `AuthRepository` (feature Authentication) también: `app/login.tsx` entrega a `LoginScreen` el `authStaticRepository` elegido en `mobileDependencies`;
- `ConsentRepository` (feature Consent) también: `app/(public)/signup.tsx` entrega a `ConsentGate` el `consentStaticRepository` elegido en `mobileDependencies`;
- `mobileDependencies` crea el único `SessionManager`, con SecureStore en el dispositivo y almacenamiento en memoria en web, y `AppProviders` lo entrega a `SessionProvider`;
- `mobileDependencies` crea el único `HttpClient` a partir de `EXPO_PUBLIC_API_URL` validada y le conecta el token y la renovación del `SessionManager`; los repositorios HTTP lo recibirán desde ahí;
- las pruebas pueden sustituir el repositorio con un double tipado;
- Application conoce la composición global, pero no se usa un service locator ni un contenedor externo.

Cuando un endpoint real esté disponible, su repositorio HTTP recibirá el `HttpClient` de `mobileDependencies`, implementará el mismo port y reemplazará al repositorio estático en la composición, como hará `authHttpRepository` en MAF-58. No se agrega un contenedor DI.

