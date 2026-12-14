# Backend Architecture Decision Records

This directory is the versioned record of architectural decisions that affect
the Backend. ADRs are immutable historical records: a later decision replaces
an earlier one by linking to it and marking the earlier record as `Superseded`.
Do not delete or rewrite an accepted decision to reflect a new direction.

## Statuses

- `Proposed`: under review; it is not yet an implemented constraint.
- `Accepted`: approved and applicable to new or changed Backend work.
- `Superseded`: replaced by a later ADR; retained for historical context.
- `Deprecated`: no longer recommended, without a replacement decision yet.

## Decision index

| ID | Title | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-modular-monolith.md) | Use a modular monolith for the Backend | Accepted |
| [ADR-002](ADR-002-postgresql-prisma.md) | Use PostgreSQL with Prisma for persistence | Accepted |
| [ADR-003](ADR-003-cognito-identity.md) | Use Cognito as the identity integration boundary | Accepted |

## Review flow

1. Create a new ADR from [`template.md`](template.md) when a decision has
   lasting architectural impact.
2. Use the next sequential identifier and a short kebab-case filename.
3. Link the ADR to its Jira work item and pull request.
4. Review decisions affecting shared contracts with Marcos before merging.
5. When a decision changes, create a new ADR, link the prior record in
   `Supersedes` or `Superseded by`, and update this index. Never erase the
   previous record.

