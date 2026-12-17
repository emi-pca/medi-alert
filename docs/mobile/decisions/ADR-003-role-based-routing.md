# ADR-003: Group routes by role and protect them with the session

**Status:** Accepted\
**Date:** 2026-12-15\
**Jira:** [MAF-10](https://pca-team-wj19bnar.atlassian.net/browse/MAF-10)\
**Pull request:** [#13](https://github.com/emi-pca/medi-alert/pull/13)\
**Supersedes:** None\
**Superseded by:** None

## Context

MediAlert is a single application with two experiences: patient and
paramedic. After signing in, each user must land on the home of their role and
must not be able to open the other role's routes, or any private route without
a session. Routes in `app/` are flat today, and
[`navigation.md`](../navigation.md) defers guards until an authentication
contract exists.

The Backend returns the role in `roleType` (`PATIENT`, `PARAMEDIC`, `DRIVER`,
or `ADMIN`) on sign-in and on `GET /users/me`. When the user has no assigned
role, `roleType` is an empty string.

## Decision

- Reorganize `app/` into Expo Router groups without changing public URLs:
  - `(public)`: welcome, sign-in, sign-up, and password recovery.
  - `(patient)`: the patient home at `/home`; History and Account join it as
    tabs when their screens exist.
  - `(paramedic)`: the paramedic home at `/emergencies`; History and Profile
    join it as tabs when their screens exist.
  Groups do not appear in URLs, so each home needs its own path.
- Protect each group in the root navigator with `Stack.Protected`, driven by
  the `SessionProvider` state from ADR-002 through a pure `routeAccess`
  function:
  - without a session, only `(public)` is reachable;
  - with a patient session, only `(patient)`;
  - with a paramedic session, only `(paramedic)`.
  A group whose guard is false is not part of the navigation tree. Opening one
  of its routes shows the first group available to the session, and a guard
  change moves the Stack to that group, so signing in needs no explicit
  redirect. A navigation inside the app to an unavailable route does nothing.
  `redirectTo` would choose the target explicitly, but it requires SDK 58.
- While the session is `restoring`, only `(public)` is mounted and
  `SessionGate` covers it, so that no route is shown and then redirected.
- The session role is the `roleType` returned by the server, never the value
  picked in the sign-in role selector. If they differ, sign-in is rejected with
  a clear message.
- `DRIVER`, `ADMIN`, and an empty `roleType` have no mobile experience in this
  scope: the app shows an access-unavailable message and clears the local
  session.
- Files in `app/` remain thin entry points that import screens from each
  feature's public `index.ts`.

## Alternatives considered

- **Manual redirects in each screen:** repeat the logic and briefly show the
  protected screen before redirecting.
- **Two applications, one per role:** the design and the project proposal
  define a single app with a role selector.

## Consequences

Private routes do not exist in the navigation tree of a user without
permission, so going back after sign-out never shows private screens.
Authorization remains the server's responsibility: route protection on Mobile
only avoids showing screens and does not protect data. Navigation tests must
verify each role's destination, the redirect without a session, attempts to
open the other role's routes, and the rejection of roles without a mobile
experience.

## References

- [`docs/mobile/navigation.md`](../navigation.md)
- [`schema.prisma`](../../../apps/backend/src/integrations/database/prisma/schema.prisma) (`RoleType`)
- [`sign-in-response.dto.ts`](../../../apps/backend/src/modules/authentication/dtos/responses/sign-in/sign-in-response.dto.ts) (`roleType`)
- [ADR-002](ADR-002-session-storage.md)
