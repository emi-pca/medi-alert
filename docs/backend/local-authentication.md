# Local Authentication Integration

The complete Mobile handoff and Postman assets are documented in
[`mab-44-mobile-handoff.md`](mab-44-mobile-handoff.md).

## Provider selection

The Backend selects exactly one authentication provider at startup:

```text
AUTH_PROVIDER=local
AUTH_PROVIDER=cognito
```

`local` requires `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_ID_SECRET`,
`JWT_ISSUER`, and `JWT_AUDIENCE`. It does not read or require Cognito
configuration. `cognito` requires the existing Cognito variables and never
accepts local JWTs.

## Mobile contract

All routes are under `/api/v1`.

### Sign in

`POST /auth/sign-in` returns HTTP `201` and preserves the existing
`{ user, token }` response shape.

```json
{
  "role": "patient",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "password": "<demo password>"
}
```

The response contains `user.roleType` (`PATIENT` or `PARAMEDIC`) and
`token.accessToken`, `token.idToken`, `token.refreshToken`, and
`token.expiresIn`. `expiresIn` is an ISO-8601 expiration timestamp.

The local `accessToken` is the only token accepted in the `Authorization:
Bearer` header. The local `idToken` is an identity token and is never accepted
for protected-resource authorization.

### Current user

`GET /users/me` requires:

```http
Authorization: Bearer <accessToken>
```

The response is the same sanitized `user` object returned by sign-in.

### Refresh

`POST /auth/refresh-token` returns HTTP `200`.

```json
{
  "refreshToken": "<opaque token>",
  "idToken": "<previous id token>"
}
```

`idToken` is retained as an optional compatibility field. Local refresh uses
only the opaque refresh token. Each successful refresh rotates the token
atomically. Reuse of a rotated token revokes the session and its active local
sessions.

### Sign out

`POST /auth/sign-out` requires the access-token header and returns `204`. It
revokes the current persisted session. The revoked access token is rejected by
subsequent protected requests.

## Errors

Invalid credentials, invalid role, inactive accounts, invalid JWTs, expired
sessions, and revoked refresh tokens return a safe `401` response without
revealing which credential failed. Validation errors return `400`.

## Demo accounts

Demo seed execution in local mode requires these untracked environment
variables:

```text
DEMO_PATIENT_PASSWORD=<local-only password>
DEMO_PARAMEDIC_PASSWORD=<local-only password>
DEMO_SEED_CONFIRMATION=YES
```

The seed stores only Argon2id password hashes. Synthetic demo identifiers are
`CC/1000000001` for the patient and `CC/2000000001` for the paramedic.

## cURL examples

```bash
curl -i -X POST "$API_URL/api/v1/auth/sign-in" \
  -H 'Content-Type: application/json' \
  -d '{"role":"patient","documentType":"CC","documentNumber":"1000000001","password":"<demo password>"}'
```

```bash
curl -i "$API_URL/api/v1/users/me" \
  -H 'Authorization: Bearer <accessToken>'
```

```bash
curl -i -X POST "$API_URL/api/v1/auth/refresh-token" \
  -H 'Content-Type: application/json' \
  -d '{"refreshToken":"<opaque refresh token>"}'
```

No passwords, JWTs, refresh tokens, or secrets belong in source control.
