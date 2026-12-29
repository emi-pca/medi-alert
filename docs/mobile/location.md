# Ubicación del dispositivo

La app necesita la ubicación para que el paramédico llegue a donde está la persona (MAF-23). La feature `location` la obtiene y explica qué hacer cuando no se puede.

## Cómo se usa

`useDeviceLocation(repository)` devuelve el estado y las acciones. Mientras el estado no sea `ready`, `LocationStateScreen` muestra qué pasa, cómo resolverlo y «Llamar al 123».

| Estado | Cuándo | Acción |
| --- | --- | --- |
| `permissionNeeded` | El sistema todavía puede preguntar | «Continuar» explica primero y luego abre la pregunta del sistema |
| `permissionDenied` | La persona negó el permiso | «Abrir Ajustes» |
| `servicesOff` | El GPS está apagado | «Activar ubicación»: diálogo del sistema en Android; ajustes de la app en iOS, que no permite abrir los del GPS |
| `checking`, `locating` | Leyendo el acceso o buscando la posición | Esperar; a los 15 segundos pasa a `notFound` |
| `notFound` | Sin señal, error o tiempo agotado | «Reintentar» |
| `ready` | Hay posición | — |

- El permiso nunca se pide solo: siempre después de la explicación.
- Al volver a la app se revisa de nuevo, porque la persona pudo cambiar los ajustes o moverse.
- El SOS y la línea 123 no esperan a la ubicación.
- Quien envíe la solicitud de ayuda (MAF-24) debe exigir el estado `ready` y mostrar `LocationStateScreen` en los demás.

## Privacidad

- Solo se usa con la app abierta; no se declara el permiso en segundo plano.
- La posición vive en memoria, no se guarda en el dispositivo y nunca se escribe en logs.
- Para mostrar la dirección, el sistema consulta su servicio de mapas (Apple o Google) con las coordenadas. El consentimiento lo informa. Si no responde en 4 segundos, se muestra la precisión sin la dirección.

## Fuera del alcance

El diseño ofrece «Escribir dirección» y «Usar dirección habitual». Aún no existe una dirección guardada ni una pantalla para escribirla, así que esos estados ofrecen la línea 123.
