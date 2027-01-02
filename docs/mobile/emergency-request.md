# Solicitud de ayuda

Desde el SOS, el paciente pide un paramédico (MAF-24). La feature `emergencies` tiene la pantalla, el envío y sus fallas.

## Flujo

`/home` → SOS → `/request-help` → «Enviar emergencia» → confirmación, o «No se pudo enviar la emergencia».

- Solo la ubicación es obligatoria. El tipo y para quién es son opcionales, para no demorar a nadie.
- La línea 123 está disponible en todos los pasos.
- Mientras el servicio sea simulado, la confirmación dice que nadie recibió la solicitud. «Buscando paramédico» la reemplaza (MAF-25).

## Sin duplicados

- El botón envía una sola vez aunque se toque dos veces.
- Cada solicitud tiene un identificador (UUID). Los reintentos repiten los mismos datos con el mismo identificador, porque un intento que falló pudo haber llegado al servidor.
- Salir de la pantalla y pedir ayuda de nuevo crea una solicitud distinta.

## Por acordar con backend (MAB-8)

`POST /emergencies` todavía no existe. El repositorio HTTP necesita:

- recibir el identificador de la solicitud y responder con la emergencia ya creada si se repite;
- definir qué pasa si el paciente ya tiene una emergencia activa, que cubre el caso de salir y volver a pedir;
- los campos: tipo (opcional), para quién es, y ubicación con latitud, longitud, precisión y dirección (opcional);
- no compartir el perfil médico del paciente cuando la ayuda es para otra persona, como le dice la pantalla.

Los valores de tipo de `EmergencyType` son propios de la app; el repositorio HTTP los traduce a los del backend.

## Diferencias con el diseño

- No promete un reintento automático: ADR-001 lo deja fuera.
- No tiene «Cambiar» dirección, porque todavía no existe una pantalla para escribirla.
- Sin conexión, llamar al 123 es la acción principal, como en «Sin conexión a internet».
- Agrega el enlace al 123 en «Pedir ayuda», porque el SOS ya no llama directamente.

## Privacidad

La solicitud vive en memoria, no se guarda en el dispositivo y nunca se escribe en logs.
