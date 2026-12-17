# ADR-002: Store the session securely with a single shared refresh

**Status:** Accepted\
**Date:** 2026-12-15\
**Jira:** [MAF-10](https://pca-team-wj19bnar.atlassian.net/browse/MAF-10)\
**Pull request:** [#13](https://github.com/emi-pca/medi-alert/pull/13)\
**Supersedes:** None\
**Superseded by:** None

## Context

`POST /sign-in` returns the user, including `roleType`, and a Cognito token
bundle: `accessToken`, `expiresIn` (the access token expiry as an ISO 8601
date-time), `idToken`, and `refreshToken`. `POST /refresh-token` requires
`idToken` and `refreshToken` and returns a new bundle.

The session must survive closing the app, renew itself without interrupting
the user, never appear in logs, and be fully removed on sign-out. The Mobile
application has no persistent storage or session state today, as described in
[`state-management.md`](../state-management.md).

## Decision

- Store `refreshToken` and `idToken` with `expo-secure-store` (Keychain on iOS,
  Keystore on Android), installed with `npx expo install expo-secure-store` so
  it matches the SDK version. Items are readable only while the device is
  unlocked and are never migrated to another device
  (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`).
- Keep `accessToken` and its `expiresIn` in memory only.
- Encapsulate access in `src/core/session`: a `SessionStorage` port (`read`,
  `write`, `clear`) with a SecureStore implementation and an in-memory double
  for tests.
- A `SessionProvider` in `src/application/providers` exposes a discriminated
  state: `restoring | anonymous | authenticated`, where `authenticated`
  carries the `role`.
- On startup, if tokens are stored, the session is renewed with
  `/refresh-token`, and the role is read again with `GET /users/me`, before
  any private screen is shown. `/refresh-token` does not return the user.
- Before an authenticated request, if `expiresIn` has passed or is about to,
  the HTTP client from ADR-001 renews first. On a `401`, it requests a single
  shared renewal: concurrent failing requests wait for the same promise and are
  retried once.
- If the server rejects the renewal, the tokens are cleared, the state becomes
  `anonymous`, and the user sees "Session expired". A transient failure (no
  connection, timeout, or server error) does not end the session: during a
  request the current token is kept, and at startup the stored tokens are kept
  for the next start while the user lands on sign-in.
- Sign-out always clears the tokens from the device. When the Backend exposes a
  revocation endpoint, it is called before clearing, without blocking the
  local sign-out if it fails.
- On web, SecureStore is not available: the session lives in memory only and
  is lost on reload.

## Alternatives considered

- **AsyncStorage for tokens:** does not encrypt data, which is not acceptable
  for credentials.
- **Also storing `accessToken`:** it is short-lived and obtained on renewal;
  storing it only increases exposure.
- **Renewing only on `401`:** works, but every expiry costs a failed request.
  `expiresIn` allows renewing ahead of time, with `401` as the fallback.
- **Session state in a global library (Redux, Zustand):** a Context with a
  discriminated state is enough for a single session consumer.

## Consequences

This adds the first native storage dependency, which requires a new build of
the development client if one is used. Retry after `401` lives in one place,
and features never handle tokens. Session tests must cover restoring on
startup, early renewal, concurrent renewal, failed renewal, and sign-out.
Server-side revocation does not exist yet, so sign-out is local only until the
Backend provides it.

## References

- [`sign-in-response.dto.ts`](../../../apps/backend/src/modules/authentication/dtos/responses/sign-in/sign-in-response.dto.ts)
- [`refresh-token-parameters.dto.ts`](../../../apps/backend/src/modules/authentication/dtos/parameters/refresh-token-parameters.dto.ts)
- [ADR-001](ADR-001-http-client.md)
- [ADR-003](ADR-003-role-based-routing.md)
