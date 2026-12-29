# Consentimiento informado

La app no pide datos personales ni médicos hasta que la persona acepta el tratamiento de sus datos (Ley 1581 de 2012, MAF-21).

## Cómo se usa

Toda pantalla que recolecte esos datos se envuelve con `ConsentGate`, de la feature `consent`. Hoy lo hace `/signup`; la información médica (MAF-38) debe usar la misma protección.

- Los hijos de `ConsentGate` no se montan hasta que el repositorio confirma la aceptación: antes de eso no existe ningún campo que llenar.
- «No acepto» no envía nada y muestra una pantalla con «Llamar al 123».
- Si el registro falla, el formulario sigue cerrado y se puede reintentar.
- La respuesta vive en memoria mientras el flujo está abierto y no se guarda en el dispositivo. Al volver a entrar, se pregunta de nuevo.

## Texto y versión

El texto está en `consentNotice.ts`. `version` cambia cada vez que cambia el texto, para que cada aceptación apunte a lo que se leyó.

El texto es un borrador del proyecto académico: el responsable y el correo de contacto son provisionales y la redacción necesita revisión jurídica antes de tratar datos reales.

## Contrato propuesto

No existe en el backend; está por acordar (MAB-7). `consentStaticRepository` lo simula y no guarda ni envía nada.

| Petición | Cuerpo | Respuesta | Autenticación |
| --- | --- | --- | --- |
| `POST /consents` | `{ version }` | `{ id, version, acceptedAt }` | Pública: en el registro aún no hay cuenta |
| `GET /consents/me` | — | La última aceptación de la persona | Con sesión; se implementa con MAF-38 |

- `acceptedAt` es la fecha y hora del servidor en ISO 8601. La app nunca envía la hora del dispositivo.
- El registro (MAF-31) debe enviar el `id` para que el servidor asocie la aceptación con la cuenta nueva.
- El servidor debe rechazar datos personales sin una aceptación vigente: la protección de la app no reemplaza esa validación.
