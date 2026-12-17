# Manejo de errores

## Errores HTTP

El cliente de `src/core/http` convierte toda falla en un `HttpError` con un `kind` discriminado (`network`, `timeout`, `unauthorized`, `forbidden`, `validation`, `conflict`, `server`, `unknown`), según [ADR-001](decisions/ADR-001-http-client.md). Conserva `status` y `messages` del contrato del backend, pero esos textos nunca se muestran: cada feature traduce el error a su propio mensaje.

## Inicio de sesión

La capa `data` de Authentication traduce el `HttpError` a un `SignInError` con un motivo propio (`signInResponseMapper.ts`), y `useSignIn` agrega los motivos que dependen del rol:

| Motivo | Origen | Qué ve la persona |
| --- | --- | --- |
| `invalidCredentials` | `401` o `400`/`422` | «Documento o contraseña incorrectos», debajo del documento, sin decir cuál dato falló |
| `roleMismatch` | El `roleType` del servidor no es el rol elegido | Mensaje debajo del documento que pide revisar el rol |
| `roleNotSupported` | `DRIVER`, `ADMIN` o cuenta sin rol | «Esta cuenta no tiene acceso a la app.» |
| `network` | Sin conexión o tiempo agotado | Toast «Sin conexión a internet» con «Reintentar» |
| `server` | `5xx` | Toast «El servidor no responde» con «Reintentar» |
| `unknown` | Cualquier otro caso | Toast «No pudimos iniciar sesión» con «Reintentar» |

Reintentar repite el último intento con los mismos datos.

## Renovación de la sesión

`toSessionError` traduce las fallas de `POST /refresh-token` y `GET /users/me` a un `SessionError`:

| Motivo | Origen | Efecto |
| --- | --- | --- |
| `expired` | `401`, `403` o `400`/`422` | Se borran los tokens y aparece «Tu sesión expiró», que lleva al inicio de sesión |
| `network`, `server`, `unknown` | Sin conexión, `5xx` u otra falla | La sesión no termina: en una petición se usa el token actual; al abrir la app se conservan los tokens y la persona llega al inicio de sesión |

Al cerrar sesión, una falla de la revocación no se muestra ni detiene nada: los tokens se borran del dispositivo igual (ADR-002). Las pantallas completas de sin conexión y error del servidor son de MAF-20. Las validaciones locales del formulario (campos vacíos o cortos) siguen en la pantalla; las demás pantallas de autenticación todavía no usan el backend.

`useHome` expone un estado discriminado `loading | success | error`, conserva las métricas previas durante un refresh y guarda la causa original dentro de `HomeLoadError` sin usarla como mensaje visible. La futura integración deberá separar errores técnicos, de dominio y desconocidos, con mensajes de presentación independientes y sin exponer causas sensibles.

No se registran tokens, contraseñas, datos médicos, ubicaciones ni información personal. No se añade un logger global sin consumidores ni política de redacción definida.

