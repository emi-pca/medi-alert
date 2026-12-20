# REST API Versioning

## Decision

The backend uses NestJS URI versioning with one global prefix:

```text
/api/v1/<resource>
```

The prefix is configured once in the application bootstrap. Controllers declare
their version through NestJS metadata and never repeat `/api` or `/v1` inside a
route decorator.

Authentication operations are grouped under `/auth`. User operations remain
under `/users`. The existing KPI path remains `/kpis/kpis` to avoid a semantic
route change in MAB-32.

## Compatibility

This is a direct migration. Legacy unversioned paths are not aliases and are
expected to return `404`. No second API version or duplicate controller tree is
introduced. A deployed consumer that still requires an unversioned path must be
coordinated before rollout; compatibility support requires a separate decision.

The change is transport-only. Existing HTTP methods, DTOs, response contracts,
status codes, authentication guards, validation behavior, and global exception
handling remain unchanged.

## Client responsibility

`EXPO_PUBLIC_API_URL` identifies the backend origin. API adapters own the
`/api/v1` suffix and resource path composition. Feature code must not duplicate
the API prefix or version.

Mobile currently uses static authentication and session repositories, so this
change does not alter its active runtime flow. The HTTP adapter integration must
be coordinated with Marcos before replacing those repositories.

## Verification

The backend integration test applies the same HTTP bootstrap configuration used
by production and verifies versioned authentication, guarded user routes, the
KPI route, DTO validation, and rejection of legacy paths. The existing global
exception-filter integration tests continue to validate the normalized error
contract at the HTTP boundary.
