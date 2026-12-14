# ADR-002: Use PostgreSQL with Prisma for persistence

**Status:** Accepted  
**Date:** 2026-12-14  
**Jira:** [MAB-18](https://pca-team-wj19bnar.atlassian.net/browse/MAB-18)  
**Pull request:** [#8](https://github.com/emi-pca/medi-alert/pull/8)
**Supersedes:** None  
**Superseded by:** None

## Context

The Backend persists domain data through Prisma and PostgreSQL. The schema,
Prisma configuration, migrations, and seeders are owned by the Backend database
integration.

## Decision

Use PostgreSQL as the Backend database and Prisma as the persistence client.
Keep Prisma access inside repositories and the database integration. Treat
migrations as historical source artifacts: preserve them, review new migration
changes explicitly, and do not reset or regenerate them as routine setup.

## Alternatives considered

No alternatives recorded. This ADR documents the persistence stack already
defined by the repository and Backend package configuration.

## Consequences

The Backend has a consistent relational persistence model, typed Prisma access,
and versioned schema changes. Local development requires PostgreSQL and careful
migration handling; `db:setup` remains a destructive operation and is excluded
from routine validation.

## References

- [`apps/backend/src/integrations/database/prisma/schema.prisma`](../../../../apps/backend/src/integrations/database/prisma/schema.prisma)
- [`docs/backend/README.md`](../../README.md)
- [`docs/backend/development-standards.md`](../../development-standards.md)

