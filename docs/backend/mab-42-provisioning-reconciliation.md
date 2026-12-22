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

The transitions are applied with an atomic compare-and-set update. A request
that loses a concurrent transition re-reads the row and accepts only the
expected destination state. It never activates an account from an unexpected
state.

## Registration reconciliation

1. A public request is accepted only for `PATIENT` and only with
   `AUTH_PROVIDER=cognito`. Local public registration remains disabled.
2. PostgreSQL creates the user in `PENDING_PROVIDER_REGISTRATION`.
3. Cognito registration returns its provider-issued `UserSub`. That subject is
   linked with a unique, idempotent database operation; email is never used as
   an identity-linking key.
4. PostgreSQL moves the user to `PENDING_CONFIRMATION`.
5. If Cognito or the database transition fails, the local row is preserved in
   its current pending state. No compensating delete is attempted.
6. A retry resumes a `PENDING_PROVIDER_REGISTRATION` row. If Cognito reports
   that the provider user already exists, the supplied credentials are
   verified by Cognito, the returned access and ID token subjects must match,
   and only that verified subject may be linked before the state transition.
   If the provider user is still unconfirmed, the backend only resends the
   confirmation code and moves the local row to `PENDING_CONFIRMATION`; it
   does not infer or link a subject from the email address.

The database unique constraints on email, phone, and `cognitoSubject` remain
the final duplicate protection. A concurrent create may lose with a database
conflict, but it cannot create a second local identity.

## Confirmation reconciliation

Confirmation is accepted only for a local `PENDING_CONFIRMATION` row. The
provider confirmation is attempted first, then PostgreSQL atomically moves the
row to `ACTIVE`. A repeated request for an already active row is a no-op. If
the provider succeeds but the local transition races or is temporarily
unavailable, the row remains non-active and a retry can recover it. An invalid
provider confirmation never changes the local state.

## Identity-linking rule

Existing rows without `cognitoSubject` are not associated automatically by
email. When a Cognito sign-in returns tokens, the backend validates the access
and ID tokens, requires matching `sub` values and the expected email claim,
then performs an atomic subject-only link. A subject already linked to another
user or a local user already linked to a different subject is rejected.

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

No Prisma migration is required: MAB-42 reuses the existing status enum,
`cognitoSubject` unique constraint, and MAB-31 integrity constraints.

## Compliance matrix and executed evidence

| Requirement                                 | Status   | Evidence                                                                           |
| ------------------------------------------- | -------- | ---------------------------------------------------------------------------------- |
| Valid provisioning transitions              | Verified | Atomic compare-and-set repository tests and PostgreSQL concurrency test            |
| Concurrent registration recovery            | Verified | Concurrent provider-registration transition test; pending-provider retry tests     |
| Concurrent identity linking                 | Verified | PostgreSQL race test; unique `cognitoSubject` conflict handling                    |
| Concurrent confirmation                     | Verified | PostgreSQL race test; only one `PENDING_CONFIRMATION → ACTIVE` transition succeeds |
| Partial Cognito/PostgreSQL failure recovery | Verified | Provider failure preservation, retry, resend, and local transition-race tests      |
| No email-based identity linking             | Verified | Existing-provider retry test and token-subject linking tests                       |
| No activation without confirmation          | Verified | Provider confirmation failure test and pending-state integration assertions        |
| Inactive/deleted account protection         | Verified | PostgreSQL tests reject reactivation transitions                                   |
| Local authentication regression             | Verified | MAB-44 local PostgreSQL integration and MAB-40 HTTP authorization integration      |

The isolated PostgreSQL run used `medi_alert_test` on loopback with
`MAB42_DATABASE_CONFIRMATION=YES`; MAB-28 target validation passed before test
setup. The MAB-42, local-authentication, and authorization integration suites
passed with 17 tests. No real AWS credentials were used; Cognito behavior was
covered with synthetic fixtures and provider error mappings.
