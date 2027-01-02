# Inyección de dependencias

La estrategia actual es explícita y pequeña:

- los ports se definen en la feature que los usa: `LocationRepository` en `features/location/application/ports` y `MedicalProfileRepository` en `features/patient/application/ports`;
- implementaciones como `locationDeviceRepository` (GPS real) y `medicalProfileStaticRepository` (simulada) viven en `data`;
- `usePatientHome(locationRepository, medicalProfileRepository)` recibe las dependencias obligatoriamente;
- `application/composition/mobileDependencies.ts` selecciona cada implementación en la frontera de composición;
- `WelcomePreferenceRepository` (feature Onboarding) sigue el mismo patrón: `app/index.tsx` entrega a `WelcomeEntryScreen` la implementación elegida en `mobileDependencies`;
- `AuthRepository` (feature Authentication) también: `app/login.tsx` entrega a `LoginScreen` el `authStaticRepository` elegido en `mobileDependencies`;
- `ConsentRepository` (feature Consent) también: `app/(public)/signup.tsx` entrega a `ConsentGate` el `consentStaticRepository` elegido en `mobileDependencies`;
- `EmergencyRepository` (feature Emergencies) también: `app/(patient)/request-help.tsx` entrega a `RequestHelpScreen` el `emergencyStaticRepository` y `createRequestId` (`randomUUID` de `expo-crypto`) elegidos en `mobileDependencies`, y `app/(patient)/active-emergency.tsx` entrega el mismo repositorio a `ActiveEmergencyScreen`;
- `mobileDependencies` crea el único `SessionManager`, con SecureStore en el dispositivo y almacenamiento en memoria en web, y `AppProviders` lo entrega a `SessionProvider`;
- `mobileDependencies` crea el único `HttpClient` a partir de `EXPO_PUBLIC_API_URL` validada y le conecta el token y la renovación del `SessionManager`; los repositorios HTTP lo recibirán desde ahí;
- las pruebas pueden sustituir el repositorio con un double tipado;
- Application conoce la composición global, pero no se usa un service locator ni un contenedor externo.

Cuando un endpoint real esté disponible, su repositorio HTTP recibirá el `HttpClient` de `mobileDependencies`, implementará el mismo port y reemplazará al repositorio estático en la composición, como hará `authHttpRepository` en MAF-58. No se agrega un contenedor DI.

