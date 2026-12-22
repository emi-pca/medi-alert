# MAB-38 — JWT Security and Cognito Validation

## Scope

MAB-38 hardens JWT validation without changing the Mobile contracts delivered by
MAB-44. `AUTH_PROVIDER=local` remains the operational mode for local development
and integration testing. Cognito remains implemented, but the tests use synthetic
RSA keys and do not require AWS credentials or an active User Pool.

## Validation rules

### Local provider

- Access tokens use the configured access secret and `HS256`.
- ID tokens use a separate configured ID secret and are never accepted by the
  protected-resource guard.
- Issuer, audience, expiration, subject, token purpose, and local session state
  are validated.
- Refresh tokens remain opaque and are persisted only as SHA-256 hashes.

### Cognito provider

- Only `RS256` is accepted.
- The issuer must be the exact User Pool issuer derived from the configured AWS
  region and User Pool ID.
- The JWT must contain a non-empty `sub` and a valid `exp` claim.
- Access tokens require `token_use=access` and `client_id` equal to the configured
  App Client ID.
- ID tokens require `token_use=id` and `aud` equal to the configured App Client
  ID.
- The protected-resource guard requests and accepts only access tokens.
- Cognito refresh uses the provider-managed opaque refresh token. The renewed
  access and ID tokens are validated after the provider response.
- The previous ID token is not required to be present or valid. Expired-ID-token
  refresh behavior is implemented by MAB-39.
- JWKS signing keys are resolved by `kid` with caching, rate limiting, and a
  bounded request timeout. The JWKS URI is derived internally and is not supplied
  by a client.

## Provider isolation

`AUTH_PROVIDER` is mandatory. The application fails configuration validation when
it is absent or invalid; it never selects a provider through fallback. The active
provider is also included in the internal validated-token payload, and the guard
rejects a token whose provider or purpose does not match the active provider and
operation.

## Error behavior

JWT verification failures are normalized to the existing MAB-35 `401` contract.
The public response does not disclose whether the failure was caused by a bad
signature, issuer, audience, client ID, expiration, key ID, or token purpose.
Provider-specific causes remain internal diagnostics only.

## Compliance matrix

| Requirement                       | Status             | Evidence                                                                                  |
| --------------------------------- | ------------------ | ----------------------------------------------------------------------------------------- |
| RS256 signature validation        | Implemented        | `CognitoAuthenticatable` verifies against the JWKS key for `kid`.                         |
| Algorithm allow-list              | Implemented        | Cognito permits only `RS256`; local permits only `HS256`.                                 |
| Issuer validation                 | Implemented        | JWT verification uses the exact derived issuer.                                           |
| Expiration and subject validation | Implemented        | `exp` is required and `sub` must be non-empty.                                            |
| Access token type enforcement     | Implemented        | Guard requests `access` and checks the validated token purpose.                           |
| ID token type enforcement         | Implemented        | Refresh requests `id`; an ID token cannot authorize protected routes.                     |
| Access `client_id` validation     | Implemented        | Access claims must match the configured App Client ID.                                    |
| ID `aud` validation               | Implemented        | ID claims must match the configured App Client ID.                                        |
| JWKS rotation support             | Implemented        | `kid` lookup plus bounded cache, rate limit, and timeout.                                 |
| Local/Cognito isolation           | Implemented        | Required provider configuration and provider marker checks.                               |
| Local sessions and revocation     | Preserved          | MAB-44 PostgreSQL session checks remain unchanged.                                        |
| Mobile response contracts         | Preserved          | No Mobile code or public token response shape changed.                                    |
| Generic authentication errors     | Implemented        | Decode failures map to the existing MAB-35 unauthorized response.                         |
| Synthetic Cognito fixtures        | Implemented        | RSA keys are generated in tests; no AWS access is required.                               |
| MAB-44 PostgreSQL integration     | Verified           | 5/5 local authentication integration tests passed against isolated PostgreSQL.            |
| MAB-44 HTTP contract smoke        | Verified           | Patient/paramedic sign-in, `users/me`, refresh, logout, and post-logout rejection passed. |
| Expired Cognito ID token renewal  | Deferred to MAB-39 | MAB-38 rejects the expired token; renewal behavior is not changed here.                   |

## Deferred dependency

The AWS SDK credential wiring identified by MAB-37 remains outside this ticket's
scope. App Client ID and App Client Secret are not AWS IAM credentials. MAB-37
must separately correct the SDK credential provider and validate the academic AWS
environment. This ticket does not require or introduce real AWS credentials.

## Verification scenarios

The Cognito unit suite covers:

- signed access token acceptance;
- signed ID token acceptance only when explicitly requested;
- ID token rejection by the access-token path;
- wrong client ID or audience;
- missing subject;
- unsupported algorithm;
- provider and token-purpose markers;
- synthetic RSA verification through a JWKS client stub.

The existing MAB-44 local integration suite continues to cover PostgreSQL login,
session rotation, reuse detection, expiration, and revocation.

### Final MAB-44 validation evidence

Against a temporary PostgreSQL cluster using an isolated `medi_alert_test`
database and ephemeral SCRAM credentials:

- Local PostgreSQL integration: **5/5 tests passed**.
- Patient sign-in: **201 Created**.
- Paramedic sign-in: **201 Created**.
- Patient `GET /api/v1/users/me`: **200 OK**, role resolved as `PATIENT`.
- Refresh token: **200 OK**.
- Sign-out: **204 No Content**.
- Access after sign-out: **401 Unauthorized**.

The temporary cluster, credentials, tokens, and application process were removed
after the smoke test.
