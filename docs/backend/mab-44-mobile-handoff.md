# MAB-44 Local Authentication — Mobile Integration Handoff

This document describes the implemented and tested local authentication contract for Mobile integration. It does not describe unimplemented registration or password-recovery behavior.

## Scope and provider selection

The Backend selects exactly one provider at startup:

```text
AUTH_PROVIDER=local
AUTH_PROVIDER=cognito
```

`AUTH_PROVIDER=local` uses PostgreSQL, Argon2id password hashes, local JWTs, and persisted sessions. It does not require Cognito variables or Cognito connectivity. `AUTH_PROVIDER=cognito` preserves the existing Cognito adapter, JWT verification, and `User.cognitoSubject` lookup. Tokens from one provider are not accepted by the other provider.

All implemented routes use the `/api/v1` prefix.

## Common HTTP error contract

Errors are returned as:

```json
{
  "statusCode": 401,
  "code": "INVALID_CREDENTIALS",
  "error": "Unauthorized",
  "messages": ["Invalid credentials."]
}
```

| Status | Code                  | Meaning                                                                       |
| -----: | --------------------- | ----------------------------------------------------------------------------- |
|    400 | `VALIDATION_ERROR`    | Request shape or scalar validation failed                                     |
|    401 | `INVALID_CREDENTIALS` | Sign-in, refresh, role, inactive account, or revoked refresh failure          |
|    401 | `UNAUTHENTICATED`     | Missing, malformed, invalid, expired, wrong-provider, or revoked access token |
|    500 | `INTERNAL_ERROR`      | Unexpected server failure                                                     |

Clients should branch on `code` and `statusCode`, not localized `messages`.

## 1. Sign in

### Request

```http
POST /api/v1/auth/sign-in
Content-Type: application/json
```

```json
{
  "role": "patient",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "password": "<local demo password>"
}
```

| Field            | Type   | Local-mode requirement    | Allowed values / format           |
| ---------------- | ------ | ------------------------- | --------------------------------- |
| `role`           | string | Required by local service | `patient`, `paramedic`            |
| `documentType`   | string | Required by local service | `CC`, `TI`, `CE`, `PPT`           |
| `documentNumber` | string | Required by local service | Digits only                       |
| `password`       | string | Required                  | Non-empty and not whitespace-only |

The transport DTO keeps document fields optional for Cognito compatibility; local mode rejects a request that omits any local identity field with `401 INVALID_CREDENTIALS`. The legacy `email` field is accepted only for Cognito mode.

### Success

Status: `201 Created`.

```json
{
  "user": {
    "id": "<uuid>",
    "email": "demo.patient@local.medi-alert.test",
    "firstName": "Demo",
    "lastName": "Patient",
    "phone": "+57000000101",
    "roleType": "PATIENT"
  },
  "token": {
    "accessToken": "<jwt>",
    "idToken": "<jwt>",
    "refreshToken": "<opaque-token>",
    "expiresIn": "2026-12-22T12:15:00.000Z"
  }
}
```

`roleType` is resolved from PostgreSQL. Local access and ID tokens are different JWTs. `expiresIn` is an ISO-8601 timestamp, not a duration or Unix timestamp.

Failures: `400 VALIDATION_ERROR` for invalid document type, non-digit document number, invalid password scalar, or unknown fields; `401 INVALID_CREDENTIALS` for unknown document, invalid password, wrong role, inactive account, or missing local identity fields.

## 2. Current user

### Request

```http
GET /api/v1/users/me
Authorization: Bearer <accessToken>
Content-Type: application/json
```

An optional body may include the opaque `refreshToken` for Cognito revocation:

```json
{ "refreshToken": "<opaque-token>" }
```

The body is optional for compatibility with local mode. Local mode revokes the
PostgreSQL session from the access token and also revokes the supplied refresh
token when present. Cognito requires the refresh token for provider-side
revocation and returns `401 INVALID_CREDENTIALS` when it is absent. Previously
issued Cognito access tokens remain valid until their expiration.

Only `accessToken` is valid in this header. `idToken` is rejected.

### Success

Status: `200 OK`.

The endpoint returns the existing user-profile DTO, a superset of Mobile's minimal user type:

```json
{
  "id": "<uuid>",
  "address": null,
  "createdAt": "2026-12-22T12:00:00.000Z",
  "deletedAt": "",
  "email": "demo.patient@local.medi-alert.test",
  "firstName": "Demo",
  "lastName": "Patient",
  "passwordUpdatedAt": "2026-12-22T12:00:00.000Z",
  "phone": "+57000000101",
  "profilePictureUrl": "",
  "status": "ACTIVE",
  "updatedAt": "2026-12-22T12:00:00.000Z",
  "roleType": "PATIENT"
}
```

When present, `address` contains `id`, `addressLine`, `addressLine2`, `city`, `countryCode`, `countryName`, `postalCode`, `provinceCode`, and `provinceName`. Null profile values are normalized to empty strings.

Failure: `401 UNAUTHENTICATED` for missing, malformed, expired, tampered, wrong-provider, ID-token, inactive-user, or revoked-session access tokens.

The guard verifies JWT signature, issuer, audience, algorithm, expiration, provider, active user state, and active persisted session.

## 3. Refresh token

### Request

```http
POST /api/v1/auth/refresh-token
Content-Type: application/json
```

```json
{
  "refreshToken": "<opaque-token>",
  "idToken": "<previous-id-token>"
}
```

`refreshToken` is required and opaque. `idToken` is optional in the Backend DTO. Mobile's current type marks it as required, so Mobile may keep sending it; local mode ignores it and never uses it for authorization.

### Success

Status: `200 OK`. The response is the same `token` object returned by sign-in. A successful refresh returns a new access token, ID token, refresh token, and ISO-8601 `expiresIn` value.

### Rotation and reuse

- Refresh tokens are stored only as hashes in PostgreSQL.
- Rotation is an atomic conditional update.
- Two concurrent refreshes using the same current token produce at most one successful response.
- Reusing a rotated token returns `401 INVALID_CREDENTIALS` and revokes the affected local session and its active local sessions.
- Expired, revoked, inactive-user, malformed, or unknown refresh tokens return `401 INVALID_CREDENTIALS`.

## 4. Sign out

### Request

```http
POST /api/v1/auth/sign-out
Authorization: Bearer <accessToken>
```

### Success

Status: `204 No Content`; there is no JSON body. The current persisted session is marked revoked, and the same access token is rejected by later protected-resource requests with `401 UNAUTHENTICATED`.

## Local Backend setup

Use a disposable PostgreSQL database. Copy the environment example and set:

```bash
cp apps/backend/env/.env.example apps/backend/env/.env.development
```

```text
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/medi_alert
AUTH_PROVIDER=local
JWT_ACCESS_SECRET=<long-random-local-secret>
JWT_ID_SECRET=<different-long-random-local-secret>
JWT_ISSUER=medi-alert-api
JWT_AUDIENCE=medi-alert-mobile
JWT_ACCESS_TTL_SECONDS=900
JWT_REFRESH_TTL_SECONDS=2592000
```

Cognito variables are not required in local mode.

Apply forward-only migrations and generate the client:

```bash
npm run prisma:migrate:deploy --workspace apps/backend
npm run prisma:generate --workspace apps/backend
```

Seed reference data and synthetic demo accounts:

```bash
npm run prisma:seed --workspace apps/backend

DEMO_SEED_CONFIRMATION=YES \
DEMO_PATIENT_PASSWORD='<local-only password>' \
DEMO_PARAMEDIC_PASSWORD='<local-only password>' \
npm run prisma:seed:demo --workspace apps/backend
```

The synthetic accounts are `CC/1000000001` (`patient`) and `CC/2000000001` (`paramedic`). Passwords are hashed with Argon2id and are never stored in source control.

Start the Backend from its application directory:

```bash
cd apps/backend
npm run start:dev
```

## Mobile on a local network

The device must reach the host's LAN address, not `localhost`:

```bash
ipconfig getifaddr en0
```

Set Mobile's existing public API URL to `http://<LAN_IP>:3000`, keep the device and computer on the same network, and allow inbound TCP port `3000` through the local firewall. No AWS resource is required for local mode. Do not modify Mobile as part of this handoff.

## Mobile contract verification

- `SignInResponseDto` receives `{ user, token }` with the expected field names.
- `roleType` values `PATIENT` and `PARAMEDIC` are supported by Mobile's mapper.
- `AuthenticationTokenResponseDto` receives `accessToken`, `idToken`, `refreshToken`, and ISO-8601 `expiresIn`.
- Mobile's `RefreshTokenRequestDto` sends both `idToken` and `refreshToken`; the Backend accepts both while local mode relies only on `refreshToken`.
- Mobile ignores extra `users/me` profile fields and consumes the shared fields plus `roleType`.

Known gaps intentionally not changed:

- Mobile currently uses `authStaticRepository` and `sessionStaticRepository`; HTTP repositories are not implemented in the current Mobile tree.
- Mobile's static password (`123456`) and static token strings are test-fixture data and are unrelated to real Backend demo credentials/tokens.

## Local-mode unsupported endpoints

These existing routes remain present for Cognito but deliberately reject local-mode calls. They must not be presented to Mobile as functional local features:

- `POST /api/v1/auth/sign-up`
- `POST /api/v1/auth/confirm-sign-up`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/confirm-forgot-password`
- `POST /api/v1/auth/resend-confirmation-code`

They require a separate local-mode design and never silently fall back to Cognito.

## Final security checklist

- `passwordHash` is never selected into response DTOs.
- Refresh tokens are never persisted in plaintext or logged.
- Access and ID tokens use different signing secrets and `typ` claims; ID tokens cannot authorize protected endpoints.
- JWT signature, issuer, audience, algorithm, and expiration are verified.
- Roles and account status are read from PostgreSQL on sign-in and protected requests.
- Revoked or expired sessions fail the guard even when an access JWT has not reached `exp`.
- Refresh rotation is atomic and reuse is detected.
- `AUTH_PROVIDER` isolates local and Cognito token paths.
- Demo passwords and JWT secrets are environment-only.

There is no Swagger/OpenAPI module in the current Backend. This document is the authoritative contract until one is introduced.
