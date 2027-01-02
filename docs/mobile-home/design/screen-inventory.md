# Screen inventory

Reference: Magic Patterns project "Mobile Emergency Response App", version 2
("Rediseño 2.0 · Paciente + Paramédico"), linked from the root README. Screen
names are copied as they appear in its "Todas las pantallas" view
(`/pantallas`). Its "Inventario" view (`/inventario`) records why each screen
of the previous Figma design was kept, redesigned, combined, removed, or
created. This document replaces the previous inventory, which was written
without access to the design.

MediAlert is a single app. After sign-in with a role selector, each role enters
its own experience with three tabs and at most two levels of depth:

- Patient: Inicio, Historial, and Cuenta.
- Paramedic: Emergencias, Historial, and Perfil.

Repository status:

- **Visual**: laid out in the repository, without API or real logic.
- **Simulated**: logic with simulated repositories and tests.
- **Pending**: does not exist in the repository yet.

Update the status and ticket of a screen in the same pull request that changes
it.

## Summary

| Group | Screens |
| --- | --- |
| Acceso · ambos roles | 5 |
| Paciente · Emergencia | 9 |
| Paciente · Pagos con Stripe | 11 |
| Paciente · Historial y cuenta | 8 |
| Paramédico · Emergencia | 10 |
| Paramédico · Historial y perfil | 5 |
| Estados y casos especiales | 13 |
| **Total** | **61** |

The design also has a "Notificaciones push" section with example push
notifications. They are not screens; each one opens an existing screen and is
covered by MAF-43 and MAF-44.

## Acceso · ambos roles

| Screen | Current route | Status | Ticket |
| --- | --- | --- | --- |
| Bienvenida (solo en el primer uso) | `/` | Simulated | MAF-14 |
| Inicio de sesión · Paciente | `/login` | Simulated | MAF-15 |
| Inicio de sesión · Paramédico | `/login` | Simulated | MAF-15 |
| Error de credenciales | `/login` | Simulated | MAF-15 |
| Recuperar contraseña | `/recover-password`, `/recover-code`, `/new-password`, `/recover-success` | Visual | MAF-45 |

The repository implements both sign-in screens as one screen with a role
selector, signing in through `authStaticRepository`. The credentials error is
an inline message on that screen, not a separate route. Password recovery is
one screen in the design and four steps in the repository.

Routes are grouped by audience (ADR-003) without changing URLs: these screens
belong to `(public)`, the patient screens to `(patient)`, and the paramedic
screens to `(paramedic)`.

## Paciente · Emergencia

| Screen | Status | Ticket |
| --- | --- | --- |
| Inicio · SOS (`/home`) | Simulated | MAF-22 |
| Pedir ayuda (`/request-help`, tipo y destinatario opcionales) | Simulated | MAF-24 |
| Buscando paramédico (`/active-emergency`) | Simulated | MAF-25 |
| Paramédico asignado | Pending | MAF-32, MAF-37 |
| En camino | Pending | MAF-34, MAF-35 |
| Está cerca | Pending | MAF-35 |
| Llegó | Pending | MAF-37 |
| En atención | Pending | MAF-37 |
| Atención finalizada (único momento de pago) | Pending | MAF-41, MAF-56 |

`/home` differs from the design in three points: the medical profile icon is blue, because red is
only for the SOS; "Cerrar sesión" stays there until the Account screen exists
(MAF-46); and the tabs and the notifications bell arrive with their screens. The
location is the real one of the device since MAF-23. Sign-in also links to the 123 line.

## Paciente · Pagos con Stripe

| Screen | Status | Ticket |
| --- | --- | --- |
| Seleccionar método | Pending | MAF-56 |
| Procesando pago | Pending | MAF-56 |
| Pago exitoso | Pending | MAF-56 |
| Pago rechazado | Pending | MAF-56 |
| Pago fallido (error de red, sin cobro) | Pending | MAF-56 |
| Métodos de pago | Pending | MAF-55 |
| Agregar tarjeta | Pending | MAF-55 |
| Tarjeta inválida | Pending | MAF-55 |
| Historial de pagos | Pending | MAF-57 |
| Recibo · Pagado | Pending | MAF-57 |
| Transacción pendiente | Pending | MAF-57 |

## Paciente · Historial y cuenta

| Screen | Status | Ticket |
| --- | --- | --- |
| Historial de emergencias | Pending | MAF-42 |
| Detalle · Paro cardíaco | Pending | MAF-42 |
| Detalle · Hipoglucemia | Pending | MAF-42 |
| Cuenta | Pending | MAF-46 |
| Información médica | Pending | MAF-38 |
| Datos personales | Pending | MAF-46 |
| Configuración (cerrar sesión) | Pending | MAF-18 |
| Notificaciones | Pending | MAF-43, MAF-44 |

The Settings screen does not exist yet. Sign-out works since MAF-18 from a
button on each role home, which moves here with MAF-46 and MAF-47.

The two detail screens show the same layout with different example
emergencies. The emergency contact is part of the patient's information, not a
separate screen.

## Paramédico · Emergencia

| Screen | Status | Ticket |
| --- | --- | --- |
| Listado con alerta nueva (`/emergencies`) | Pending | MAF-28 |
| Listado sin alertas | Pending | MAF-28 |
| No disponible (`/emergencies`) | Simulated | MAF-26 |
| Detalle + mapa (ETA, distancia, dirección y ficha mínima) | Pending | MAF-29, MAF-39 |
| Calculando ruta | Pending | MAF-33 |
| Navegación | Pending | MAF-33, MAF-36 |
| Llegando | Pending | MAF-36 |
| En el lugar | Pending | MAF-36, MAF-39 |
| Atención en curso | Pending | MAF-40 |
| Finalizar | Pending | MAF-41 |

The patient's medical record for the paramedic has no screen of its own in the
design: a summary appears in "Detalle + mapa". `/emergencies` exists since
MAF-17; MAF-26 adds the availability switch and "No disponible", and the
list arrives with MAF-28.

## Paramédico · Historial y perfil

| Screen | Status | Ticket |
| --- | --- | --- |
| Historial de atenciones | Pending | MAF-42 |
| Detalle de atención | Pending | MAF-42 |
| Perfil profesional | Pending | MAF-47 |
| Configuración (cerrar sesión) | Pending | MAF-18 |
| Notificaciones | Pending | MAF-43 |

## Estados y casos especiales

| Screen | Role | Status | Ticket |
| --- | --- | --- | --- |
| Sin conexión a internet | Paciente | Simulated | MAF-20 |
| Activa tu ubicación (explicación previa al permiso) | Paciente | Simulated | MAF-23 |
| El GPS está desactivado | Ambos | Simulated | MAF-23 |
| Sin permiso de ubicación | Ambos | Simulated | MAF-23 |
| No encontramos tu ubicación | Paciente | Simulated | MAF-23 |
| No se pudo enviar la emergencia | Paciente | Simulated | MAF-24 |
| Todos los paramédicos están ocupados | Paciente | Simulated | MAF-25 |
| Obteniendo tu ubicación | Ambos | Simulated | MAF-23 (paciente), MAF-33 (paramédico) |
| Emergencia cancelada (view of the patient, not in the design) | Paciente | Simulated | MAF-25 |
| Emergencia cancelada | Paramédico | Pending | With the paramedic flow (S3) |
| No pudimos calcular la ruta | Paramédico | Pending | MAF-33 |
| Algo salió mal de nuestro lado | Ambos | Simulated | MAF-20 |
| Tu sesión expiró | Ambos | Simulated | MAF-16, MAF-20 |
| Aún no tienes emergencias | Ambos | Pending | MAF-42 |
| Cargando (skeleton) | Ambos | Pending | MAF-28 |

The loading state uses the existing `LoadingSkeleton` component and arrives with
the first list (MAF-28). Full-screen states use `StateScreen`; states inside a
screen use `StateView`. `SessionGate` shows "Tu sesión expiró" when a renewal is
rejected (MAF-16), and the connection and server states when the session cannot
be restored at startup (MAF-20). The location states use the real location of the
device; "Activa tu ubicación" is not in the design, and "Llamar al 123" replaces
"Escribir dirección" and "Usar dirección habitual" until an address can be saved.

## Repository screens outside the design

| Screen | Route | Note |
| --- | --- | --- |
| Consentimiento informado | `/signup` | The design has no consent screen; MAF-21 defines it with Design System components. Simulated. |
| Registro | `/signup` | The design has no sign-up screen; MAF-31 defines it. |
| Crear | `/create` | Placeholder screen; not in design v2. |
