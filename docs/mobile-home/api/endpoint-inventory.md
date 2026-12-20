# REST API Endpoint Inventory

MediAlert exposes the backend contract under the `/api/v1` URI prefix. The
base URL remains an environment concern; clients must append `/api/v1` at their
API adapter boundary instead of embedding it in individual feature paths.

## Versioned endpoints

| Method | Route                                   | Module         | Authentication                      |
| ------ | --------------------------------------- | -------------- | ----------------------------------- |
| POST   | `/api/v1/auth/sign-up`                  | Authentication | Public                              |
| POST   | `/api/v1/auth/sign-in`                  | Authentication | Public                              |
| POST   | `/api/v1/auth/confirm-sign-up`          | Authentication | Public                              |
| POST   | `/api/v1/auth/forgot-password`          | Authentication | Public                              |
| POST   | `/api/v1/auth/confirm-forgot-password`  | Authentication | Public                              |
| POST   | `/api/v1/auth/resend-confirmation-code` | Authentication | Public                              |
| POST   | `/api/v1/auth/refresh-token`            | Authentication | Public                              |
| GET    | `/api/v1/users/me`                      | Users          | Authenticated                       |
| PUT    | `/api/v1/users/me`                      | Users          | Authenticated                       |
| GET    | `/api/v1/users/phone/registered`        | Users          | Authenticated                       |
| PATCH  | `/api/v1/users/status`                  | Users          | Authenticated                       |
| GET    | `/api/v1/kpis/kpis`                     | Analytics      | Public until authorization is added |

The KPI path intentionally remains `/kpis/kpis`; changing its resource
semantics is outside MAB-32.

## Migration policy

The unversioned routes and the previous analytics module route are not
supported aliases. Consumers must migrate to `/api/v1` without relying on
legacy controllers. HTTP methods, request DTOs, response DTOs, status codes,
guards, and the global exception contract remain unchanged.

Mobile currently uses static repositories. When its HTTP repositories are
introduced, the API adapter must compose the versioned path from the configured
base URL. The base URL and API version are deliberately separate settings.
