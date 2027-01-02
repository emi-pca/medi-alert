# Manejo de errores

## Errores HTTP

El cliente de `src/core/http` convierte toda falla en un `HttpError` con un `kind` discriminado (`network`, `timeout`, `unauthorized`, `forbidden`, `validation`, `conflict`, `server`, `unknown`), según [ADR-001](decisions/ADR-001-http-client.md). Conserva `status`, `code` y `messages` del contrato del backend, pero esos textos nunca se muestran: cada feature traduce el error a su propio mensaje. `code` es el código estable del backend (`docs/backend/error-handling.md`) y falta si la respuesta no lo trae.

## Estados compartidos

`httpFailureReason`, en `src/core/http`, es la única traducción de una falla a los estados comunes de la app. La capa `data` de cada feature parte de ella y solo agrega lo que cambia en su caso de uso (en el inicio de sesión, un `401` son credenciales incorrectas).

| Motivo | `kind` | Pantalla | Acciones |
| --- | --- | --- | --- |
| `network` | `network`, `timeout` | «Sin conexión a internet» (`ServiceFailureScreen`) | «Llamar al 123» si aplica y «Reintentar» |
| `server` | `server` | «Algo salió mal de nuestro lado» (`ServiceFailureScreen`) | «Reintentar» y «Llamar al 123» si aplica |
| `expired` | `unauthorized` | «Tu sesión expiró» (`SessionExpiredScreen`) | «Iniciar sesión» |
| `unknown` | Los demás | Ninguna compartida | La decide la feature |

`ServiceFailureScreen` pertenece a la feature `failures` y se importa desde su `index.ts`. `emergencyCall` ofrece la línea 123: se usa donde un paciente pueda necesitar ayuda y se omite en las pantallas del paramédico. `activeEmergency` agrega que la emergencia sigue en curso, y solo se pasa cuando existe una. `useEmergencyCall` abre el teléfono con el 123; si el dispositivo no puede, un Toast de advertencia indica marcarlo desde otro teléfono. `EmergencyCallLink` ofrece la línea como acción secundaria: está en el inicio del paciente y en el inicio de sesión, para que funcione también sin sesión.

Una falla que no impide usar la pantalla (por ejemplo, al iniciar sesión) se sigue mostrando con un Toast.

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

## Solicitud de ayuda

El repositorio rechaza con `EmergencyRequestError` y la pantalla «No se pudo enviar la emergencia» ofrece siempre reintentar y llamar al 123:

| Motivo | Acción principal | Por qué |
| --- | --- | --- |
| `network` | «Llamar al 123» | La llamada no necesita datos |
| `server`, `unknown` | «Reintentar ahora» | Puede funcionar en el siguiente intento |

Reintentar repite los mismos datos con el mismo identificador. No hay reintento automático ([ADR-001](decisions/ADR-001-http-client.md)). Ver [emergency-request.md](emergency-request.md).

## Emergencia activa

- Si falla una actualización, la búsqueda sigue en pantalla con el aviso «No pudimos actualizar el estado» y la consulta siguiente se hace igual.
- Si nunca cargó, `ServiceFailureScreen` ofrece reintentar y llamar al 123.
- Si falla la cancelación, la pantalla dice que la solicitud puede seguir activa y ofrece reintentar. Nunca muestra «Emergencia cancelada» sin la confirmación del servidor.

## Renovación de la sesión

`toSessionError` traduce las fallas de `POST /refresh-token` y `GET /users/me` a un `SessionError`:

| Motivo | Origen | Efecto |
| --- | --- | --- |
| `expired` | `401`, `403` o `400`/`422` | Se borran los tokens y aparece «Tu sesión expiró», que lleva al inicio de sesión |
| `network`, `server` | Sin conexión, tiempo agotado o `5xx` | La sesión no termina: en una petición se usa el token actual; al abrir la app se conservan los tokens y aparece la pantalla del estado con «Reintentar» ([ADR-004](decisions/ADR-004-session-restore-retry.md)) |
| `unknown` | Otra falla | La sesión no termina: en una petición se usa el token actual; al abrir la app se conservan los tokens y la persona llega al inicio de sesión |

Al cerrar sesión, una falla de la revocación no se muestra ni detiene nada: los tokens se borran del dispositivo igual (ADR-002). Las validaciones locales del formulario (campos vacíos o cortos) siguen en la pantalla; las demás pantallas de autenticación todavía no usan el backend.

`usePatientHome` carga la ubicación y el perfil médico por separado: cada dato tiene su estado y su propio reintento, y no guarda ni muestra la causa. La ubicación distingue permiso sin pedir, permiso negado, GPS apagado y no encontrada, porque cada caso se resuelve distinto ([location.md](location.md)). El SOS y la línea 123 no dependen de ninguno, así que funcionan mientras cargan, cuando fallan y sin conexión.

No se registran tokens, contraseñas, datos médicos, ubicaciones ni información personal. No se añade un logger global sin consumidores ni política de redacción definida.

