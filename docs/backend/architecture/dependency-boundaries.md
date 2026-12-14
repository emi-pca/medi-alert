# Backend dependency boundaries

This document records the current Backend dependency map and the target rules
for new or changed code. It is an inventory and review aid, not permission to
rewrite the Backend in one pass.

## Current module inventory

| Boundary | Current responsibility | Infrastructure access |
| --- | --- | --- |
| `authentication` | Sign-up, sign-in, confirmation, and token flows | Uses `UsersRepository` and the Auth integration |
| `users` | User transport, use cases, validation, and persistence | `UsersRepository` owns user persistence |
| `patients` | Patient transport and patient creation use case | `PatientRepository` owns patient, role, and insurance-provider persistence |
| `analytics` | Session KPI transport and read model | `KpisService` uses a direct aggregate SQL query for the analytics read model |
| `i18n` | Localized messages and translation services | No database or provider access |
| `app` | Application composition and global filters | Composes feature and integration modules |
| `integrations/auth` | Cognito adapter and authentication-provider errors | AWS Cognito SDK |
| `integrations/database` | Prisma client lifecycle, schema, migrations, seeders, and database errors | PostgreSQL through Prisma |

## Target dependency direction

```text
controller -> application service -> repository or integration contract
                                      -> infrastructure adapter
repository -> database integration
integration adapter -> external SDK or database client
```

The following rules are enforceable review criteria:

1. Controllers MUST NOT depend directly on `Database`, Prisma clients, or AWS
   SDK clients.
2. Application services SHOULD depend on repositories or explicit integration
   contracts. They own use-case decisions and application errors.
3. Repositories and adapters own persistence/provider calls and translate
   infrastructure details at the boundary.
4. Feature modules MUST import another feature through its public module or
   contract surface. Avoid importing another feature's implementation file
   when an exported repository or service is available.
5. `apps/mobile` MUST communicate with the Backend only through API contracts;
   it must not import Backend source, Prisma models, or server dependencies.
6. Database schema, migrations, and seeders remain owned by
   `integrations/database`.

## Audited findings and scope

- `PatientService` previously queried `Database` directly. MAB-21 moves those
  queries behind `PatientRepository` and adds service regression coverage.
- `UserService` had an unused `Database` constructor dependency. MAB-21 removes
  that dependency; `UsersRepository` remains the persistence boundary.
- `KpisService` still uses `Database.$queryRaw` for its analytics aggregate.
  This is a deliberate read-model exception and should move behind a dedicated
  analytics repository if the query surface grows.
- No module import cycle was identified in the current module composition.
  Future cycles MUST be resolved through ownership or contracts, not hidden
  with `forwardRef` without a documented reason.

## Reproducible boundary check

From the repository root, inspect direct infrastructure imports in feature code:

```bash
rg -n "from ['\"](@prisma/client|@integrations/database)['\"]" \
  apps/backend/src/modules
```

The output requires review, not blanket elimination: repository files and the
documented analytics read-model exception are expected; controllers and
application services should not add new direct database access.

## References

- [`docs/architecture.md`](../../architecture.md)
- [`docs/backend/development-standards.md`](development-standards.md)
- [`apps/backend/AGENTS.md`](../../apps/backend/AGENTS.md)
- [MAB-21](https://pca-team-wj19bnar.atlassian.net/browse/MAB-21)
