# ADR-004: Offer a retry when the session cannot be restored at startup

**Status:** Accepted\
**Date:** 2026-12-29\
**Jira:** [MAF-20](https://pca-team-wj19bnar.atlassian.net/browse/MAF-20)\
**Pull request:** [#41](https://github.com/emi-pca/medi-alert/pull/41)\
**Supersedes:** None; it changes one rule of [ADR-002](ADR-002-session-storage.md)\
**Superseded by:** None

## Context

[ADR-002](ADR-002-session-storage.md) sends the user to sign-in when a stored
session cannot be renewed at startup because of a transient failure. The tokens
are kept, but nothing explains what happened, and signing in fails for the same
reason. For a patient in an emergency, that screen offers no way to get help.

The Backend also rotates refresh tokens and revokes the session when a rotated
token is reused, so a retry must never send an old token.

## Decision

- Add `unavailable` to the session state, with the `reason` (`network` or
  `server`) and whether a retry is running.
- `SessionGate` covers the routes with `ServiceFailureScreen`, which offers
  "Reintentar" and the 123 line. The role is unknown at that point, so the line
  is always offered.
- `retryRestore` runs one attempt at a time and only from `unavailable`.
- Renewed tokens are stored before requesting the user, so a retry after a
  failed `GET /users/me` sends the current refresh token.
- A failure without a known cause still leads to sign-in with the tokens kept,
  so nobody is held on a screen whose retry may never succeed.

The rest of ADR-002 stays in force.

## Alternatives considered

- **Keep sending the user to sign-in:** hides the cause and asks for
  credentials that cannot be checked.
- **Retry automatically in the background:** needs connectivity detection and
  a waiting policy; no use case requires them yet.
- **Open the home with the last known role:** would require storing the role
  and showing private screens without a confirmed session.

## Consequences

The user recovers the session without signing in again, and a patient can
always reach the 123 line. Every consumer of the session state must handle one
more case; `routeAccess` treats it as having no session.

## References

- [`error-handling.md`](../error-handling.md)
- [`state-management.md`](../state-management.md)
- [`docs/backend/mab-44-mobile-handoff.md`](../../backend/mab-44-mobile-handoff.md)
