# MAB-42 — Provisioning and Confirmation Reconciliation

## State model

MAB-42 owns only the provisioning transitions below. Administrative account
state changes remain outside this flow and are not broadened by this ticket.

| State                           | Meaning                                                             | Valid next state                  |
| ------------------------------- | ------------------------------------------------------------------- | --------------------------------- |
| `PENDING_PROVIDER_REGISTRATION` | PostgreSQL exists, but provider registration has not been completed | `PENDING_CONFIRMATION`            |
| `PENDING_CONFIRMATION`          | Provider registration exists and confirmation is still required     | `ACTIVE`                          |
| `ACTIVE`                        | Provider confirmation and local activation are complete             | No provisioning transition        |
| `INACTIVE`                      | Administrative restriction                                          | No public-registration transition |

The transitions are applied with an atomic compare-and-set update. Each update
also requires the persisted `PATIENT` role, the expected `cognitoSubject`, a
non-deleted row, and `providerRegistrationStartedAt`. A request that loses a
concurrent transition re-reads the row and accepts only the expected
destination state. It never activates an account from an unexpected state.

## Registration reconciliation

1. A public request is accepted only for `PATIENT` and only with
   `AUTH_PROVIDER=cognito`. Local public registration remains disabled.
2. PostgreSQL creates the user in `PENDING_PROVIDER_REGISTRATION`.
   `providerRegistrationStartedAt` is persisted as evidence that this backend
   initiated the controlled registration operation.
3. Cognito registration returns its provider-issued `UserSub`. That subject is
   linked with a unique, idempotent database operation; email is never used as
   an identity-linking key.
4. PostgreSQL moves the user to `PENDING_CONFIRMATION`.
5. If Cognito or the database transition fails, the local row is preserved in
   its current pending state. No compensating delete is attempted.
6. A retry resumes a `PENDING_PROVIDER_REGISTRATION` row only when
   `providerRegistrationStartedAt` proves that the backend initiated the
   original operation. If Cognito reports that the provider user already
   exists, the supplied credentials are verified by Cognito, the returned
   access and ID token subjects must match, and only that verified subject may
   be linked before the state transition. Without persisted evidence, the
   backend does not retry, link, resend, or associate by email; the row remains
   pending administrative reconciliation. If the provider user is still
   unconfirmed after a verified retry, the backend only resends the
   confirmation code and keeps the local row pending.

The database unique constraints on email, phone, and `cognitoSubject` remain
the final duplicate protection. A concurrent create may lose with a database
conflict, but it cannot create a second local identity.

## Confirmation reconciliation

Confirmation is accepted only for a local `PENDING_CONFIRMATION` row with a
persisted registration-attempt marker, the `PATIENT` role, and a subject linked
during the authorized provisioning operation. The provider
confirmation is attempted first, then PostgreSQL atomically moves the row to
`ACTIVE`. A repeated request for an already active row is a no-op. If the
provider succeeds but the local transition races or is temporarily unavailable,
the row remains non-active and is left for safe reconciliation. An invalid
provider confirmation never changes the local state. A provider response that
only says the account is already confirmed is not sufficient evidence to
activate the local account and is rejected.

## Identity-linking rule

Existing rows without `cognitoSubject` are not associated automatically by
email. Cognito login validates the access and ID tokens, requires matching
`sub` values, and resolves the local user exclusively with
`findByCognitoSubject`. An unlinked email account, including a privileged role,
is rejected and remains available only for explicit administrative
reconciliation. A subject already linked to another user or a local user
already linked to a different subject is rejected.

## Editable sequence diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant API as AuthenticationService
    participant DB as PostgreSQL
    participant Cognito

    Client->>API: POST /auth/sign-up (PATIENT)
    API->>DB: create user(PENDING_PROVIDER_REGISTRATION)
    API->>Cognito: SignUp(username, password)
    alt provider succeeds
        Cognito-->>API: UserSub
        API->>DB: link verified UserSub (unique, idempotent)
        API->>DB: CAS PENDING_PROVIDER_REGISTRATION -> PENDING_CONFIRMATION
        API-->>Client: 204
    else provider or database failure
        Cognito-->>API: error
        API-->>Client: safe error
        Note over DB: Keep pending row; never delete as compensation
    end

    Client->>API: POST /auth/confirm-sign-up(code)
    API->>DB: read state
    alt state is ACTIVE
        API-->>Client: 204 idempotent no-op
    else state is PENDING_CONFIRMATION
        API->>Cognito: ConfirmSignUp(code)
        Cognito-->>API: confirmed
        API->>DB: CAS PENDING_CONFIRMATION -> ACTIVE
        API-->>Client: 204
    else provider confirmation fails
        Cognito-->>API: error
        API-->>Client: safe provider error
        Note over DB: State remains PENDING_CONFIRMATION
    end
```

## Recovery and observability

Operations should retry pending rows through the public Cognito flow or an
authorized backend reconciliation process. Logs may contain the user ID,
transition, provider, and error class, but must not contain passwords,
confirmation codes, access tokens, refresh tokens, or provider client secrets.

MAB-42 adds one incremental Prisma migration for
`providerRegistrationStartedAt`. Existing migrations, the status enum,
`cognitoSubject` unique constraint, and MAB-31 integrity constraints remain
unchanged.

## Compliance matrix and executed evidence

| Requirement                                           | Status   | Evidence                                                                             |
| ----------------------------------------------------- | -------- | ------------------------------------------------------------------------------------ |
| Valid provisioning transitions                        | Verified | Atomic compare-and-set repository tests and PostgreSQL concurrency test              |
| Persisted evidence required for retries               | Verified | `providerRegistrationStartedAt` guard and no-evidence regression test                |
| Role and subject protected atomically                 | Verified | CAS filters require `PATIENT` and the expected `cognitoSubject`                      |
| Concurrent registration recovery                      | Verified | Concurrent provider-registration transition test; pending-provider retry tests       |
| Concurrent identity linking                           | Verified | PostgreSQL race test; unique `cognitoSubject` conflict handling                      |
| Concurrent confirmation                               | Verified | PostgreSQL race test; only one `PENDING_CONFIRMATION → ACTIVE` transition succeeds   |
| Partial Cognito/PostgreSQL failure recovery           | Verified | Provider failure preservation, retry, resend, and local transition-race tests        |
| No email-based identity linking                       | Verified | Cognito login resolves only by `cognitoSubject`; unlinked-email regression test      |
| No activation without linked subject and confirmation | Verified | Unlinked confirmation, provider failure, and `UserAlreadyConfirmedError` regressions |
| Inactive/deleted account protection                   | Verified | PostgreSQL tests reject reactivation transitions                                     |
| Local authentication regression                       | Verified | MAB-44 local PostgreSQL integration and MAB-40 HTTP authorization integration        |

The isolated PostgreSQL run used `medi_alert_test` on loopback with
`MAB42_DATABASE_CONFIRMATION=YES`; MAB-28 target validation passed before test
setup. The MAB-42, local-authentication, authorization, and MAB-30 identity
integration suites passed with 21 tests. The complete backend suite passed with
20 suites and 173 tests. No real AWS credentials were used;
Cognito behavior was covered with synthetic fixtures and provider error
mappings.
