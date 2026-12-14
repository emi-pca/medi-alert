# ADR-003: Use Cognito as the identity integration boundary

**Status:** Accepted  
**Date:** 2026-12-14  
**Jira:** [MAB-18](https://pca-team-wj19bnar.atlassian.net/browse/MAB-18)  
**Pull request:** [#8](https://github.com/emi-pca/medi-alert/pull/8)
**Supersedes:** None  
**Superseded by:** None

## Context

The Backend integrates with Amazon Cognito for identity and authentication.
Provider-specific configuration and SDK access belong to the authentication
integration, while application services need a replaceable capability for
authentication use cases.

## Decision

Use Cognito as the external identity provider and keep its SDK, configuration,
token validation, and provider errors inside `src/integrations/auth`. Expose
application-facing contracts such as `Authenticatable` to services, and map
provider failures to safe application errors at the Backend boundary.

## Alternatives considered

No alternatives recorded. This ADR documents the identity integration already
present in the Backend configuration and module structure.

## Consequences

Authentication use cases remain testable without live Cognito access, and
provider-specific details do not leak into controllers or API responses. Local
development requires placeholder Cognito configuration when flows exercise the
integration; credentials must remain outside source control.

## References

- [`apps/backend/env/.env.example`](../../../../apps/backend/env/.env.example)
- [`docs/backend/development-standards.md`](../../development-standards.md)
- [`apps/backend/src/integrations/auth`](../../../../apps/backend/src/integrations/auth)

