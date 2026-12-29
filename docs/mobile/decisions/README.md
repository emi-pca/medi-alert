# Mobile Architecture Decision Records

This directory is the versioned record of architectural decisions that affect
`apps/mobile`. It follows the same rules as the
[Backend ADR record](../../backend/architecture/decisions/README.md): ADRs are
immutable historical records, and a later decision replaces an earlier one by
linking to it and marking the earlier record as `Superseded`. Do not delete or
rewrite an accepted decision to reflect a new direction.

## Statuses

- `Proposed`: under review; it is not yet an implemented constraint.
- `Accepted`: approved and applicable to new or changed Mobile work.
- `Superseded`: replaced by a later ADR; retained for historical context.
- `Deprecated`: no longer recommended, without a replacement decision yet.

## Decision index

| ID | Title | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-http-client.md) | Use an in-house HTTP client over `fetch` with typed errors | Accepted |
| [ADR-002](ADR-002-session-storage.md) | Store the session securely with a single shared refresh | Accepted |
| [ADR-003](ADR-003-role-based-routing.md) | Group routes by role and protect them with the session | Accepted |
| [ADR-004](ADR-004-session-restore-retry.md) | Offer a retry when the session cannot be restored at startup | Accepted |

## Review flow

1. Create a new ADR from the
   [Backend template](../../backend/architecture/decisions/template.md) when a
   decision has lasting architectural impact on the Mobile application.
2. Use the next sequential identifier and a short kebab-case filename.
3. Link the ADR to its Jira work item and pull request.
4. Review decisions affecting shared API contracts with the Backend team before
   merging.
5. Mark the ADR as `Accepted` in the pull request that implements it, and
   update the `docs/mobile` documents that describe the current state in that
   same change.
6. When a decision changes, create a new ADR, link the prior record in
   `Supersedes` or `Superseded by`, and update this index. Never erase the
   previous record.

File and symbol naming rules are in
[`naming-conventions.md`](../naming-conventions.md).
