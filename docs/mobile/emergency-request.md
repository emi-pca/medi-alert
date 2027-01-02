# Solicitud de ayuda

Desde el SOS, el paciente pide un paramédico (MAF-24), ve la búsqueda y puede cancelarla (MAF-25). Todo vive en la feature `emergencies`.

## Flujo

`/home` → SOS → `/request-help` → «Enviar emergencia» → `/active-emergency`, o «No se pudo enviar la emergencia».

- Solo la ubicación es obligatoria. El tipo y para quién es son opcionales, para no demorar a nadie.
- La línea 123 está disponible en todos los pasos.
- Mientras el servicio sea simulado, la búsqueda y «paramédicos ocupados» dicen que nadie recibe la solicitud (`SIMULATION_NOTICE`). Se quita al conectar la API.

## Búsqueda y cancelación

- El estado se consulta cada 5 segundos con la app abierta, y de inmediato al volver a ella.
- A los 60 segundos sin paramédico aparece «Todos los paramédicos están ocupados». «Seguir esperando» vuelve a la búsqueda por otros 60. El tiempo se mide en el teléfono desde que abre la pantalla (`SEARCH_WAIT_MS`), porque su reloj y el del servidor pueden diferir.
- Cancelar pide confirmación, y solo se muestra «Emergencia cancelada» cuando el servidor la confirma.
- Salir de la pantalla no cancela: el SOS vuelve a la solicitud activa. Mostrar su estado al abrir la app llega con MAF-32.
- El repositorio simulado nunca asigna un paramédico y guarda la solicitud en memoria: se pierde al cerrar la app.

## Sin duplicados

- El botón envía una sola vez aunque se toque dos veces.
- Cada solicitud tiene un identificador (UUID). Los reintentos repiten los mismos datos con el mismo identificador, porque un intento que falló pudo haber llegado al servidor.
- Con una solicitud activa, pedir ayuda lleva a ella en vez de crear otra. Si no se puede saber si existe, se permite enviar: la ayuda no espera.

## Por acordar con backend (MAB-8)

Ninguno de los endpoints de emergencias existe todavía. El repositorio HTTP necesita:

- recibir el identificador de la solicitud y responder con la emergencia ya creada si se repite;
- responder con la emergencia activa si el paciente ya tiene una;
- `GET /emergencies/active`: identificador, código corto, estado, fecha de creación, tipo y dirección, y cómo responde cuando no hay ninguna;
- `POST /emergencies/:id/cancel`: hasta qué estado se permite, y que repetirla no sea un error;
- el tiempo de espera antes de avisar que los paramédicos están ocupados (hoy 60 segundos en la app);
- los campos: tipo (opcional), para quién es, y ubicación con latitud, longitud, precisión y dirección (opcional);
- no compartir el perfil médico del paciente cuando la ayuda es para otra persona, como le dice la pantalla.

Los valores de tipo de `EmergencyType` son propios de la app; el repositorio HTTP los traduce a los del backend.

## Diferencias con el diseño

- No promete un reintento automático: ADR-001 lo deja fuera.
- No tiene «Cambiar» dirección, porque todavía no existe una pantalla para escribirla.
- Sin conexión, llamar al 123 es la acción principal, como en «Sin conexión a internet».
- Agrega el enlace al 123 en «Pedir ayuda», porque el SOS ya no llama directamente.

- «Registramos tu solicitud» no promete cuánto tarda, porque no hay datos que lo respalden.
- No tiene «Agregar síntomas o detalles»: no está en los criterios ni en el contrato.
- «Emergencia cancelada» solo está diseñada para el paramédico; el paciente tiene un texto propio. Confirmar la cancelación tampoco está en el diseño.

## Privacidad

La solicitud vive en memoria, no se guarda en el dispositivo y nunca se escribe en logs.
