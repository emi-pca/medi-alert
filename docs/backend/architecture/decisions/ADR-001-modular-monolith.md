# ADR-001: Use a modular monolith for the Backend

**Status:** Accepted  
**Date:** 2026-12-14  
**Jira:** [MAB-18](https://pca-team-wj19bnar.atlassian.net/browse/MAB-18)  
**Pull request:** [#8](https://github.com/emi-pca/medi-alert/pull/8)
**Supersedes:** None  
**Superseded by:** None

## Context

The Backend is a NestJS application with feature modules and infrastructure
integrations. The mobile application communicates with it through API
contracts; it must not import Backend source or persistence dependencies.

## Decision

Keep the Backend as a modular monolith. Organize feature boundaries under
`src/modules` and external systems and persistence under `src/integrations`.
Controllers handle transport, services coordinate use cases, and repositories
or adapters isolate infrastructure.

## Alternatives considered

No alternatives recorded. This ADR documents the architecture already required
by the repository rules and Backend development standards.

## Consequences

The Backend keeps one deployment and can use straightforward module-local
transactions. Module boundaries, dependency direction, and explicit contracts
must be maintained to prevent the monolith from becoming tightly coupled.

## References

- [`docs/architecture.md`](../../../architecture.md)
- [`docs/backend/development-standards.md`](../../development-standards.md)
- [`AGENTS.md`](../../../../AGENTS.md)

