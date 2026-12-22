# MAB-40 — Authorization and Role Matrix

## Authorization model

`AuthenticatorGuard` remains responsible for authentication and session
admission. It validates the provider-specific access token, resolves the user
from PostgreSQL, rejects inactive or logically deleted accounts, and verifies
the local persisted session when `AUTH_PROVIDER=local`.

`RolesGuard` is a reusable authorization guard. Routes declare their allowed
persisted roles with `@Roles(...)`. The guard reads the role attached by
`AuthenticatorGuard`; it never trusts a role supplied by Mobile or a token
claim. A route without `@Roles(...)` has no role restriction and is allowed to
continue after authentication; a route with required roles and no matching
principal returns `403 FORBIDDEN`.

Authentication and authorization failures remain distinct:

- `401 UNAUTHENTICATED` means the request has no valid authenticated principal
  (missing, expired, malformed, wrong-provider, revoked, inactive, or deleted
  access token).
- `403 FORBIDDEN` means the principal is authenticated but its persisted role is
  not allowed for the route.

## Current endpoint matrix

| Endpoint                             | Authentication                      | Allowed roles                     | Ownership / state rule                                                   |
| ------------------------------------ | ----------------------------------- | --------------------------------- | ------------------------------------------------------------------------ |
| `POST /api/v1/auth/sign-in`          | Public                              | N/A                               | Credentials and role are checked against PostgreSQL in local mode.       |
| `POST /api/v1/auth/refresh-token`    | Refresh token                       | N/A                               | Provider session and linked active user must be valid.                   |
| `POST /api/v1/auth/sign-out`         | Revocation-only                     | N/A                               | Local access and optional refresh tokens must identify the same session. |
| `GET /api/v1/users/me`               | `AuthenticatorGuard` + `RolesGuard` | PATIENT, PARAMEDIC, DRIVER, ADMIN | Returns only the authenticated principal.                                |
| `PUT /api/v1/users/me`               | `AuthenticatorGuard` + `RolesGuard` | PATIENT, PARAMEDIC, DRIVER, ADMIN | Updates only `req.user.id`; request bodies cannot select another user.   |
| `GET /api/v1/users/phone/registered` | `AuthenticatorGuard` + `RolesGuard` | PATIENT, PARAMEDIC, DRIVER, ADMIN | Uses the existing Mobile-compatible request contract.                    |
| `PATCH /api/v1/users/status`         | `AuthenticatorGuard` + `RolesGuard` | ADMIN                             | Updates only the authenticated administrator's user record.              |
| `GET /api/v1/kpis/kpis`              | `AuthenticatorGuard` + `RolesGuard` | ADMIN                             | Analytics are not exposed to patient, paramedic, or driver accounts.     |

No emergency routes or MAB-41, MAB-42, or MAB-49 functionality is introduced
by this ticket. The patient controller remains without operational endpoints;
future resource routes must apply both role and ownership checks.

## MAB-36 follow-up: phone enumeration risk

`GET /api/v1/users/phone/registered` currently returns different messages for
registered and unregistered phone numbers. Because the route is callable by any
authenticated role, a caller who can submit arbitrary phone values may infer
whether an account exists. This is an account-enumeration risk reserved for
MAB-36. MAB-40 keeps the existing Mobile-compatible contract and does not add
rate limiting, response unification, or other behavior changes here.

## Role policy

| Role      | Current access                                                          | Explicitly denied                        |
| --------- | ----------------------------------------------------------------------- | ---------------------------------------- |
| PATIENT   | Own profile read/update and authenticated phone lookup                  | User status changes and KPI analytics    |
| PARAMEDIC | Own profile read/update and authenticated phone lookup                  | User status changes and KPI analytics    |
| DRIVER    | Own profile read/update and authenticated phone lookup                  | User status changes and KPI analytics    |
| ADMIN     | Own profile read/update, phone lookup, status update, and KPI analytics | Resources not implemented by the Backend |

Roles and account state are resolved from PostgreSQL on every guarded request;
changing a user's role, status, or logical-deletion marker takes effect without
reissuing a token. Access tokens are never used as an authorization source for
role or ownership decisions.

## Test evidence

The authorization tests cover:

- permitted PATIENT and PARAMEDIC role decisions;
- wrong-role rejection with `403 FORBIDDEN`;
- missing principal fail-closed behavior;
- inactive and logically deleted users rejected by `AuthenticatorGuard` with
  `401 UNAUTHENTICATED`;
- logically deleted users rejected during local login and local/Cognito refresh;
- local session and resource ownership patterns using the authenticated user
  identifier rather than client-supplied identifiers.

This document intentionally describes only endpoints implemented in the
Backend and does not change Mobile contracts or AWS provider behavior.

## Validation evidence

- Authorization-focused guard and ownership tests: **11 passed**.
- Isolated PostgreSQL HTTP authorization suite: **4/4 tests passed**.
- The isolated suite validates `MAB40_DATABASE_URL` with the MAB-28 disposable
  database guard and requires `MAB40_DATABASE_CONFIRMATION=YES` before fixture
  cleanup.
- Full Backend Jest suite: **16 suites passed, 124 tests passed**; three
  environment-dependent suites remain skipped by the default command.
- Typecheck, lint, build, Prisma validation, and Prisma generation passed.
- Lint retains two pre-existing line-length warnings outside this change.
