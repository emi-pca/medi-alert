# Inventario de endpoints observado

| Método | Ruta | Módulo | Estado |
|---|---|---|---|
| POST | `/sign-up` | authentication | Implementado parcialmente |
| POST | `/sign-in` | authentication | Implementado |
| POST | `/confirm-sign-up` | authentication | Implementado |
| POST | `/forgot-password` | authentication | Implementado |
| POST | `/confirm-forgot-password` | authentication | Implementado |
| POST | `/resend-confirmation-code` | authentication | Implementado |
| POST | `/refresh-token` | authentication | Implementado con contrato dudoso |
| GET | `/users/me` | users | Implementado |
| PUT | `/users/me` | users | Implementado |
| GET | `/users/phone/registered` | users | Body en GET; revisar |
| PATCH | `/users/status` | users | Autorización insuficiente |
| GET | `/analytics/sessions/kpis/kpis` | analytics | Ruta duplicada/no wiring confirmado; tabla ausente |
| — | pacientes/emergencias/fleet/notificaciones | — | Requeridos, no implementados |

