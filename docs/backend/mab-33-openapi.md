# MAB-33 — Backend OpenAPI

## Runtime configuration

Swagger is configured by the backend environment:

```dotenv
SWAGGER_ENABLED=true
SWAGGER_PATH=docs
```

`SWAGGER_ENABLED` defaults to `true` outside production and `false` in
production. Set it explicitly to `false` when the interactive documentation is
not required. The UI is served at `/api/{SWAGGER_PATH}` and the reproducible
JSON document at `/api/{SWAGGER_PATH}-json` after the `/api` global prefix is
applied.

The checked-in specification is [openapi.json](./openapi.json). Regenerate it
from the real NestJS application with:

```bash
npm run openapi:generate --workspace apps/backend
```

The generator uses the actual controllers and DTO metadata; it does not define
parallel routes. The current document contains only the following versioned
operations:

| Tag | Operations |
| --- | --- |
| Authentication | `POST /api/v1/auth/sign-in`, `POST /api/v1/auth/refresh-token`, `POST /api/v1/auth/sign-out`, `POST /api/v1/auth/sign-up`, `POST /api/v1/auth/confirm-sign-up`, `POST /api/v1/auth/resend-confirmation-code`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/confirm-forgot-password` |
| Users | `GET /api/v1/users/me`, `GET /api/v1/users/phone/registered`, `PUT /api/v1/users/me`, `PATCH /api/v1/users/status` |
| Analytics | `GET /api/v1/kpis/kpis` |

The `patients` controller currently exposes no operations and is intentionally
absent from the specification.

## Authentication and authorization

Protected operations use the `access-token` HTTP Bearer security scheme. The
Bearer value must be the `accessToken` returned by sign-in or refresh. The
`idToken` is an identity token and must never authorize a protected endpoint.
Role restrictions are documented from the existing `@Roles` metadata:

- `GET /users/me`, `GET /users/phone/registered`, and `PUT /users/me`: all
  existing roles (`PATIENT`, `PARAMEDIC`, `DRIVER`, `ADMIN`).
- `PATCH /users/status` and `GET /kpis/kpis`: `ADMIN` only.

The application role and account state are resolved from PostgreSQL on each
protected request. The specification documents the stable MAB-35 error envelope
(`statusCode`, `code`, `error`, and `messages`) for validation, authentication,
authorization, provider, conflict, and server failures.

## Provider differences

With `AUTH_PROVIDER=local`, sign-in consumes `documentType`,
`documentNumber`, `role` (`patient` or `paramedic`), and `password`. Local
refresh rotates the opaque refresh token atomically. Public registration and
password recovery remain disabled in local mode.

With `AUTH_PROVIDER=cognito`, sign-in consumes `email` and `password`.
Cognito refresh uses the provider refresh token and validates the renewed token
pair; it does not require the previous ID token to be valid. Sign-up,
confirmation, resend-confirmation, and password recovery are Cognito flows.
Public sign-up remains restricted to `PATIENT`.

All examples in the specification are synthetic placeholders. No credentials,
JWTs, refresh tokens, or provider secrets are included.
