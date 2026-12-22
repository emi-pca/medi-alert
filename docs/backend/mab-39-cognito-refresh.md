# MAB-39 — Cognito Refresh Without a Current ID Token

## Scope

MAB-39 corrects Cognito refresh without changing the Mobile request or response
contracts from MAB-44. `AUTH_PROVIDER=local` remains unchanged: PostgreSQL
sessions, atomic refresh rotation, reuse detection, and revocation continue to be
handled by `LocalAuthenticatable`.

## Cognito refresh flow

The backend now uses Cognito's `GetTokensFromRefreshToken` operation. The request
contains only the provider-managed opaque refresh token, the configured App Client
ID, and the App Client Secret when the App Client requires one. It does not decode
or require the previous ID token, so an expired ID token does not block a valid
refresh session.

The optional `idToken` request field remains accepted for Mobile compatibility but
is not used to authorize or identify the refresh request.

After Cognito returns a token bundle, the backend:

1. validates the new access token as `token_use=access`;
2. validates the new ID token as `token_use=id`;
3. requires both tokens to contain the same `sub`;
4. resolves the local user exclusively by `cognitoSubject`;
5. rejects missing, inactive, or mismatched local identities with the existing
   MAB-35 unauthorized response.

If Cognito rotates the refresh token, the returned token is propagated. If the
provider does not return a new refresh token, the submitted opaque refresh token
is preserved in the response contract.

## Error and security behavior

- Cognito provider errors are mapped through the existing authentication error
  mapper; refresh failures do not expose provider details or tokens.
- Newly returned tokens are cryptographically and semantically validated before
  the linked user is accepted.
- A token pair with different subjects is rejected.
- Local refresh behavior and session revocation are not delegated to Cognito and
  were not changed by this ticket.
- No token, client secret, or AWS credential is logged or stored in the
  repository.

## Compliance matrix

| Requirement                                     | Status      | Evidence                                                                            |
| ----------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| Refresh does not require a current ID token     | Implemented | `GetTokensFromRefreshTokenCommand`; service no longer decodes request `idToken`.    |
| Valid Cognito refresh token produces new tokens | Implemented | Cognito adapter exchanges the opaque refresh token and returns the provider result. |
| Renewed access token validation                 | Implemented | Validated with `decode(..., 'access')`.                                             |
| Renewed ID token validation                     | Implemented | Validated with `decode(..., 'id')`.                                                 |
| Access/ID subject consistency                   | Implemented | The two renewed `sub` values must match.                                            |
| App Client validation                           | Preserved   | MAB-38 Cognito claim validation remains active.                                     |
| `cognitoSubject` linkage                        | Implemented | PostgreSQL lookup uses `findByCognitoSubject`.                                      |
| Active user validation                          | Implemented | Inactive or missing linked users receive unauthorized.                              |
| Invalid/revoked refresh handling                | Implemented | Provider errors remain mapped; local session checks remain unchanged.               |
| Local rotation and reuse protection             | Preserved   | MAB-44 `LocalAuthenticatable` was not changed.                                      |
| Mobile contract compatibility                   | Preserved   | `idToken` remains optional and response shape is unchanged.                         |
| Concurrent refresh coverage                     | Preserved   | MAB-44 atomic concurrency tests remain active.                                      |
| Unlinked user rejection                         | Implemented | Renewed `sub` must resolve through `cognitoSubject`.                                |
| Invalid renewed token rejection                 | Implemented | Access/ID decode failures stop refresh before the PostgreSQL lookup.                |
| Refresh without provider rotation               | Implemented | The submitted refresh token is preserved when Cognito omits a replacement.          |

## Test evidence

Synthetic Cognito tests cover refresh without an ID token, refreshed token
validation, mismatched subjects, expired ID tokens, and provider command inputs.
The existing isolated PostgreSQL suite continues to cover invalid refresh tokens,
expired sessions, concurrent rotation, reuse detection, and revocation.

### Final validation evidence

- Cognito synthetic refresh and identity tests: **22/22 passed**.
- MAB-44 PostgreSQL integration against an isolated `medi_alert_test` database:
  **5/5 passed**.
- Local HTTP smoke with an omitted/invalid ID token field: patient and paramedic
  sign-in **201**, `users/me` **200**, refresh **200**, sign-out **204**, and
  post-logout access **401**.
- Full Backend Jest suite: **14 suites passed, 109 tests passed**; the two
  environment-dependent suites remained skipped by the default command.
- Backend lint, typecheck, build, Prisma validation, and Prisma generation passed.

Temporary PostgreSQL credentials, tokens, database files, and processes were
removed after the isolated validation run.
