# Matriz de trazabilidad inicial

| Requisito | Pantalla/prototipo | Caso de uso | Endpoint actual/requerido | Entidad | Prueba |
|---|---|---|---|---|---|
| FR-01 | No verificable externamente | Register/Confirm/SignIn/Reset | `/sign-up`, `/confirm-sign-up`, `/sign-in`, `/forgot-password`, `/confirm-forgot-password` | User + Cognito | Unit + e2e |
| FR-02 | No verificable externamente | Get/Update profile | `GET/PUT /users/me` | User, Address | e2e |
| FR-03 | No verificable externamente | Create patient | Requerido | Patient, MedicalHistory | Unit + e2e |
| FR-04 | No verificable externamente | Create/Assign/Track emergency | Requerido | Emergency | e2e + contract |
| FR-05 | No verificable externamente | Notify/Accept emergency | Requerido | Notification, Paramedic | integration |
| FR-07 | Dashboard/KPI no verificable | Retrieve KPIs | `/analytics/sessions/kpis` propuesto | Session requerida | integration |

