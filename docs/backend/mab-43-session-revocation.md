# MAB-43 — Session Revocation and Logout

## Scope

MAB-43 completes provider-aware logout and refresh-token revocation without
changing Mobile response contracts or the local PostgreSQL session model from
MAB-44.

## `POST /api/v1/auth/sign-out`

The endpoint is revocation-only and returns `204 No Content` for a valid or
repeated logout. It is intentionally not protected by `AuthenticatorGuard`, so
a session can be closed repeatedly after its first revocation. Other protected
endpoints remain guarded.

```http
POST /api/v1/auth/sign-out
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Optional request body:

```json
{
  "refreshToken": "<opaque-refresh-token>"
}
```

The body is optional to preserve the existing Mobile request in local mode.
Local mode revokes the PostgreSQL session identified by the access token. If a
refresh token is also supplied, it must belong to that same session; otherwise
neither token is revoked and the endpoint returns the existing MAB-35
unauthorized response. Cognito mode requires the opaque refresh token and sends
it to Cognito using `RevokeTokenCommand`; without it, the endpoint returns the
same unauthorized response because no provider-side revocation can be
performed.

## Provider behavior

### Local PostgreSQL

- Logout marks the current session as revoked.
- Repeating logout is idempotent.
- The refresh token and its previous rotated value cannot renew the session after
  revocation.
- Expired sessions and invalid refresh tokens return the existing MAB-35
  unauthorized response.
- Access tokens are rejected after logout because the guard checks the persisted
  session state.

### Cognito

- Logout revokes the provider-managed refresh token when one is supplied.
- Cognito authorization failures for an already revoked or expired refresh token
  are treated as successful repeated logout, preserving idempotence.
- Provider failures are normalized through the existing authentication error
  mapper and do not expose provider details or tokens.
- Revoking a refresh token does not invalidate access tokens that Cognito already
  issued. Those access tokens remain usable until their `exp` claim, subject to
  the existing JWT validation rules. New refresh operations fail after revocation.
- If Mobile sends no refresh token, local logout remains successful when a valid
  access token identifies the session, while Cognito returns
  `401 INVALID_CREDENTIALS` rather than reporting a revocation that did not
  occur.

## Security and compatibility

- Refresh tokens are never logged or persisted by the logout flow.
- Logout is a revocation-only endpoint. Repeating logout for the same valid
  session is idempotent and returns `204`; a request with no valid access or
  refresh credential returns `401 INVALID_CREDENTIALS`. Other protected
  endpoints remain guarded by `AuthenticatorGuard` and require a valid access
  token and active session.
- `refreshToken` is optional for local mode and required for Cognito revocation.
- No Mobile code, AWS infrastructure, Prisma schema, or migration was changed.

## Compliance matrix

| Requirement                             | Status      | Evidence                                                                   |
| --------------------------------------- | ----------- | -------------------------------------------------------------------------- |
| Local session revocation                | Implemented | PostgreSQL session `revokedAt` update through existing provider.           |
| Cognito refresh-token revocation        | Implemented | `RevokeTokenCommand` with App Client configuration.                        |
| Idempotent logout                       | Implemented | Repeated local logout and Cognito `NotAuthorizedException` handling.       |
| Renewal after local revocation          | Implemented | Refresh rejects revoked sessions.                                          |
| Renewal after Cognito revocation        | Implemented | Cognito provider rejects the revoked opaque token.                         |
| Expired sessions                        | Preserved   | Existing local expiration and JWT validation checks remain active.         |
| Inactive users                          | Preserved   | Refresh identity checks continue to require active PostgreSQL users.       |
| Error compatibility                     | Preserved   | MAB-35 unauthorized/provider mappings remain in use.                       |
| Previously issued Cognito access tokens | Documented  | They remain valid until expiration; revocation targets refresh capability. |

## Final validation evidence

- Focused authentication, guard, and logout tests: **34/34 passed**.
- Isolated PostgreSQL local revocation suite: **7/7 tests passed**, including
  repeated revocation and refresh rejection after revocation.
- Full Backend Jest suite: **14 suites passed, 116 tests passed**; two
  environment-dependent suites remain skipped by the default command.
- Backend lint, typecheck, build, Prisma validation, and Prisma generation passed.

Temporary PostgreSQL credentials, tokens, database files, and processes were
removed after the isolated run.
