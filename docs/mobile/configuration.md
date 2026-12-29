# Configuración

La configuración Expo permanece en `apps/mobile`. Las variables `EXPO_PUBLIC_*` se consideran públicas porque forman parte del bundle; no deben contener secretos. Las credenciales y archivos `.env` reales son locales y los ejemplos usan placeholders.

## URL de la API

`EXPO_PUBLIC_API_URL` define la URL de la API por ambiente ([ADR-001](decisions/ADR-001-http-client.md), aceptado). Para desarrollo local se copia `apps/mobile/.env.example` a `apps/mobile/.env`, que Git ignora.

- `application/composition/apiConfig.ts` (`resolveApiBaseUrl`) la valida una sola vez: debe ser una URL absoluta `http` o `https`. Si falta o no es válida, la app se detiene al arrancar con un mensaje que indica cómo configurarla.
- `mobileDependencies.ts` la lee con la expresión literal `process.env.EXPO_PUBLIC_API_URL`, que es la forma en que Expo la incorpora al bundle.
- Con ella se crea el único cliente HTTP (`src/core/http`). Su primer consumidor será el repositorio HTTP de inicio de sesión (MAF-58); en el sprint 1 el inicio de sesión usa el repositorio simulado.

`src/core` contiene solo capacidades técnicas con consumidor: el cliente HTTP y el almacenamiento de la sesión (`src/core/session`), según [ADR-002](decisions/ADR-002-session-storage.md) (aceptado). El cliente HTTP recibe el token de acceso del gestor de sesión, que lo renueva antes de vencer, y ante un `401` pide una renovación y reintenta una vez.

## Almacenamiento seguro

`expo-secure-store` (instalado con `npx expo install`) guarda `idToken` y `refreshToken` en el Keychain o el Keystore, accesibles solo con el dispositivo desbloqueado y sin migrar a otro dispositivo. Es un módulo nativo: un cliente de desarrollo propio debe recompilarse para incluirlo; Expo Go ya lo trae. En web se usa almacenamiento en memoria.

## Ubicación

`expo-location` (instalado con `npx expo install`) lee la ubicación. Su plugin en `app.json` define el texto del permiso en iOS y no declara la ubicación en segundo plano ni la actividad física. Es un módulo nativo: un cliente de desarrollo propio debe recompilarse para incluirlo. En Expo Go el permiso se pide a nombre de «Expo Go» y con su texto.
