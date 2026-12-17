# Configuración

La configuración Expo permanece en `apps/mobile`. Las variables `EXPO_PUBLIC_*` se consideran públicas porque forman parte del bundle; no deben contener secretos. Las credenciales y archivos `.env` reales son locales y los ejemplos usan placeholders.

## URL de la API

`EXPO_PUBLIC_API_URL` define la URL de la API por ambiente ([ADR-001](decisions/ADR-001-http-client.md), aceptado). Para desarrollo local se copia `apps/mobile/.env.example` a `apps/mobile/.env`, que Git ignora.

- `application/composition/apiConfig.ts` (`resolveApiBaseUrl`) la valida una sola vez: debe ser una URL absoluta `http` o `https`. Si falta o no es válida, la app se detiene al arrancar con un mensaje que indica cómo configurarla.
- `mobileDependencies.ts` la lee con la expresión literal `process.env.EXPO_PUBLIC_API_URL`, que es la forma en que Expo la incorpora al bundle.
- Con ella se crea el único cliente HTTP (`src/core/http`). Su primer consumidor será el repositorio HTTP de inicio de sesión (MAF-58); en el sprint 1 el inicio de sesión usa el repositorio simulado.

`src/core` contiene solo capacidades técnicas con consumidor: hoy el cliente HTTP. El almacenamiento seguro de la sesión llegará con MAF-16, según [ADR-002](decisions/ADR-002-session-storage.md) (propuesto).
