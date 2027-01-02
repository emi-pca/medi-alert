# Mobile traceability matrix

This is the single traceability matrix for `apps/mobile`. It links each
functional requirement to its screens and API, and each Jira work item of the
MAF project to its branch, pull request, tests, and evidence.

Expected chain: requirement → story → ticket → branch → pull request → test →
evidence → release.

Requirement identifiers are the ones in
[`functional-requirements.md`](functional-requirements.md). Screen groups are
the ones in [`screen-inventory.md`](../design/screen-inventory.md). A ticket
without an approved requirement shows `—`; do not invent new identifiers.

## Update rules

- The person who closes a ticket completes its row in the pull request that
  implements it: branch, pull request, tests, evidence, and status.
- **Test** names the test files or commands that verify the ticket. Use
  `Docs only` for documentation-only work.
- **Evidence** points to the pull request section, screenshot, log, or recording
  that shows the result.
- **Status** is `Pending`, `In progress`, or `Done`. A row becomes `Done` only
  when the pull request is merged.
- New tickets are added to the section of their epic in key order.

## Requirements

| Requirement | Description | Screen groups | Endpoint (current or required) | Entity | Test level |
| --- | --- | --- | --- | --- | --- |
| FR-01 | Sign up, confirm the account, sign in, and recover the password | Acceso · ambos roles | `/sign-up`, `/confirm-sign-up`, `/sign-in`, `/refresh-token`, `/forgot-password`, `/confirm-forgot-password` | User + Cognito | Unit + e2e |
| FR-02 | View and update the profile and address | Paciente · Historial y cuenta; Paramédico · Historial y perfil | `GET/PUT /users/me` | User, Address | e2e |
| FR-03 | Create and view medical information | Paciente · Historial y cuenta | Required | Patient, MedicalHistory | Unit + e2e |
| FR-04 | Create and track an emergency (patient) | Paciente · Emergencia; Estados y casos especiales | Required | Emergency | e2e + contract |
| FR-05 | Receive notifications and operate an emergency (paramedic) | Paramédico · Emergencia; Estados y casos especiales | Required | Notification, Paramedic | Integration |
| FR-07 | View analytics and KPIs (administrator) | Outside the mobile app | `/analytics/sessions/kpis` (proposed) | Session (required) | Integration |

## Base: access and session by role (MAF-1)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | MAF-10 | Registrar mediante ADR las decisiones del frontend y su nomenclatura | P0 | S1 | `docs/MAF-10` | [#13](https://github.com/emi-pca/medi-alert/pull/13) | Docs only | Validation section of #13 | Done |
| — | MAF-11 | Auditar el sistema de diseño contra Magic Patterns | P0 | S1 | `docs/MAF-11` | [#14](https://github.com/emi-pca/medi-alert/pull/14) | Docs only | Validation and Evidence sections of #14 | Done |
| — | MAF-12 | Configurar Jest para medir la cobertura de toda la lógica móvil | P0 | S1 | `chore/MAF-12` | [#16](https://github.com/emi-pca/medi-alert/pull/16) | `npm run test:logic:coverage`, `npm run test:design-system:coverage` | Validation and Evidence sections of #16 | Done |
| — | MAF-13 | Implementar el componente Toast del sistema de diseño | P0 | S1 | `feat/MAF-13` | [#17](https://github.com/emi-pca/medi-alert/pull/17) | `Toast.test.tsx`, `tokens.test.ts` | Validation and Evidence sections of #17 | Done |
| — | MAF-14 | Mostrar la bienvenida solo en el primer uso | P0 | S1 | `feat/MAF-14` | [#18](https://github.com/emi-pca/medi-alert/pull/18) | `useWelcomeGate.test.ts`, `welcomePreferenceStorageRepository.test.ts`, `WelcomeEntryScreen.test.tsx` | Validation and Evidence sections of #18 | Done |
| FR-01 | MAF-15 | Iniciar sesión con documento, contraseña y rol | P0 | S1 | `feat/MAF-15` | [#19](https://github.com/emi-pca/medi-alert/pull/19) | `createHttpClient.test.ts`, `useSignIn.test.ts`, `authStaticRepository.test.ts`, `LoginScreen.test.tsx` | Validation and Evidence sections of #19 | Done |
| FR-01 | MAF-16 | Mantener y renovar la sesión de forma segura | P0 | S1 | `feat/MAF-16` | [#20](https://github.com/emi-pca/medi-alert/pull/20) | `createSessionManager.test.ts`, `secureSessionStorage.test.ts`, `SessionProvider.test.tsx`, `SessionGate.test.tsx` | Validation and Evidence sections of #20 | Done |
| FR-01 | MAF-17 | Llevar a cada rol a su inicio y proteger sus rutas | P0 | S1 | `feat/MAF-17` | [#21](https://github.com/emi-pca/medi-alert/pull/21) | `routeAccess.test.ts`, `RootNavigator.test.tsx` | Validation and Evidence sections of #21 | Done |
| FR-01 | MAF-18 | Cerrar sesión de forma segura | P0 | S1 | `feat/MAF-18` | [#22](https://github.com/emi-pca/medi-alert/pull/22) | `createSessionManager.test.ts`, `sessionStaticRepository.test.ts`, `RootNavigator.test.tsx` | Validation and Evidence sections of #22 | Done |
| — | MAF-19 | Actualizar el inventario de pantallas y la matriz de trazabilidad del frontend | P0 | S1 | `docs/MAF-19` | [#23](https://github.com/emi-pca/medi-alert/pull/23) | Docs only | Validation and Evidence sections of #23 | Done |
| — | MAF-59 | Alinear la iconografía y las primitivas del sistema de diseño con Magic Patterns | P0 | S1 | `feat/MAF-59` | [#15](https://github.com/emi-pca/medi-alert/pull/15) | `Icon.test.tsx`, `IconButton.test.tsx`, `ComponentContracts.test.tsx` | Validation and Evidence sections of #15 | Done |
| FR-01 | MAF-58 | Integrar el acceso y la sesión con la API real | — | S2 | | | | | Pending |

## Module 1: typed request and acceptance of emergencies (MAF-2)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | MAF-20 | Mostrar los estados de conectividad, error del servidor y sesión expirada | P0 | S2 | `feat/MAF-20` | [#41](https://github.com/emi-pca/medi-alert/pull/41) | `httpFailureReason.test.ts`, `StateScreen.test.tsx`, `ServiceFailureScreen.test.tsx`, `useEmergencyCall.test.ts`, `createSessionManager.test.ts`, `SessionGate.test.tsx` | Validation and Evidence sections of #41 | Done |
| FR-03 | MAF-21 | Aceptar el consentimiento informado | P0 | S2 | `feat/MAF-21` | [#42](https://github.com/emi-pca/medi-alert/pull/42) | `useConsent.test.ts`, `consentStaticRepository.test.ts`, `ConsentGate.test.tsx` | Validation and Evidence sections of #42 | Done |
| FR-04 | MAF-22 | Mostrar el inicio del paciente con SOS y llamada al 123 | P0 | S2 | `feat/MAF-22` | [#43](https://github.com/emi-pca/medi-alert/pull/43) | `usePatientHome.test.ts`, `medicalProfileStaticRepository.test.ts`, `PatientHomeScreen.test.tsx`, `SosButton.test.tsx`, `EmergencyCallLink.test.tsx`, `LoginScreen.test.tsx` | Validation and Evidence sections of #43 | Done |
| FR-04 | MAF-23 | Pedir el permiso de ubicación y manejar sus estados | P0 | S2 | `feat/MAF-23` | [#44](https://github.com/emi-pca/medi-alert/pull/44) | `useDeviceLocation.test.ts`, `locationDeviceRepository.test.ts`, `LocationStateScreen.test.tsx`, `PatientHomeScreen.test.tsx`, `StateScreen.test.tsx` | Validation and Evidence sections of #44 | Done |
| FR-04 | MAF-24 | Pedir ayuda indicando el tipo de emergencia | P0 | S2 | `feat/MAF-24` | [#45](https://github.com/emi-pca/medi-alert/pull/45) | `useEmergencyRequest.test.ts`, `emergencyStaticRepository.test.ts`, `RequestHelpScreen.test.tsx`, `PatientHomeScreen.test.tsx`, `RootNavigator.test.tsx` | Validation and Evidence sections of #45 | Done |
| FR-04 | MAF-25 | Ver la búsqueda de paramédico y cancelar la solicitud | P0 | S2 | `feat/MAF-25` | [#46](https://github.com/emi-pca/medi-alert/pull/46) | `useActiveEmergency.test.ts`, `useCancelEmergency.test.ts`, `emergencyStaticRepository.test.ts`, `ActiveEmergencyScreen.test.tsx`, `RequestHelpScreen.test.tsx`, `RootNavigator.test.tsx` | Validation and Evidence sections of #46 | Done |
| FR-05 | MAF-26 | Marcar la disponibilidad del paramédico | P0 | S2 | `feat/MAF-26` | [#47](https://github.com/emi-pca/medi-alert/pull/47) | `useAvailability.test.ts`, `availabilityStaticRepository.test.ts`, `ParamedicHomeScreen.test.tsx` | Validation and Evidence sections of #47 | Done |
| — | MAF-27 | Implementar BottomSheet y la fila de emergencia del listado | P0 | S2 | | | | | Pending |
| FR-05 | MAF-28 | Ver las solicitudes cercanas ordenadas por distancia | P0 | S2 | | | | | Pending |
| FR-05 | MAF-29 | Ver el detalle y aceptar una solicitud | P0 | S2 | | | | | Pending |
| — | MAF-30 | Agregar lint, typecheck y pruebas del móvil al pipeline CI | P0 | S2 | | | | | Pending |
| FR-01 | MAF-31 | Registrarse y confirmar la cuenta desde la app | P1 | S2 | | | | | Pending |

## Module 2: geolocated tracking (MAF-3)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-04, FR-05 | MAF-32 | Mostrar el estado actual de la emergencia según el rol | P0 | S3 | | | | | Pending |
| FR-05 | MAF-33 | Compartir la ubicación del paramédico en camino | P0 | S3 | | | | | Pending |
| FR-04 | MAF-34 | Seguir en el mapa al paramédico asignado | P0 | S3 | | | | | Pending |
| FR-04 | MAF-35 | Ver la ruta, el tiempo de llegada y el aviso de proximidad | P0 | S3 | | | | | Pending |
| FR-05 | MAF-36 | Avanzar la emergencia desde la vista del paramédico | P0 | S3 | | | | | Pending |
| FR-04 | MAF-37 | Mostrar al paciente cada estado de su emergencia | P0 | S3 | | | | | Pending |

## Module 3: shared medical record (MAF-4)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-03 | MAF-38 | Registrar la información médica y el contacto de emergencia | P0 | S3 | | | | | Pending |
| FR-03 | MAF-39 | Consultar la ficha médica del paciente al llegar | P0 | S3 | | | | | Pending |

## Module 4: care record and closing (MAF-5)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-05 | MAF-40 | Registrar la atención realizada | P0 | S3 | | | | | Pending |
| FR-04, FR-05 | MAF-41 | Finalizar la emergencia y mostrar el resumen | P0 | S3 | | | | | Pending |
| FR-04, FR-05 | MAF-42 | Consultar el historial de emergencias con su línea de tiempo | P0 | S3 | | | | | Pending |

## Module 5: notifications by state (MAF-6)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-05 | MAF-43 | Recibir en la bandeja los avisos de cada cambio de estado | P0 | S3 | | | | | Pending |
| FR-05 | MAF-44 | Abrir la emergencia desde un aviso | P1 | S3 | | | | | Pending |

## Account and profiles (MAF-7)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FR-01 | MAF-45 | Recuperar la contraseña | P1 | S3 | | | | | Pending |
| FR-02 | MAF-46 | Ver y editar los datos personales del paciente | P1 | S3 | | | | | Pending |
| FR-02 | MAF-47 | Ver el perfil profesional del paramédico | P1 | S3 | | | | | Pending |

## Quality, evaluation, and delivery (MAF-8)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | MAF-48 | Habilitar el modo demo para los escenarios de simulación | P0 | S4 | | | | | Pending |
| — | MAF-49 | Ajustar la UI final contra Magic Patterns | P0 | S4 | | | | | Pending |
| — | MAF-50 | Revisar la accesibilidad de los flujos principales | P0 | S4 | | | | | Pending |
| — | MAF-51 | Completar la cobertura de la lógica móvil | P0 | S4 | | | | | Pending |
| — | MAF-52 | Automatizar la prueba E2E de SOS a cierre en dos dispositivos | P0 | S4 | | | | | Pending |
| — | MAF-53 | Tomar los snapshots de las pantallas principales | P0 | S4 | | | | | Pending |
| — | MAF-54 | Escribir el manual de usuario de la app | P0 | S4 | | | | | Pending |

## Module 6: complementary copayment (MAF-9)

| Requirement | Ticket | Title | Priority | Sprint | Branch | PR | Test | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | MAF-55 | Guardar un método de pago de prueba | P1 | S4 | | | | | Pending |
| — | MAF-56 | Pagar el copago al terminar la atención | P1 | S4 | | | | | Pending |
| — | MAF-57 | Consultar el historial de pagos y el recibo | P1 | S4 | | | | | Pending |
