# Contributing to MediAlert

The general monorepo rules are in [`AGENTS.md`](AGENTS.md). For new or changed
Backend code, also apply the normative conventions in
[`docs/backend/development-standards.md`](docs/backend/development-standards.md).

## Conventional Commits

Every commit and pull request title must use this format:

```text
<type>(<scope>): <subject>
```

Use an imperative, concise subject without a trailing period. The allowed types are:

| Type | Use for |
| --- | --- |
| `feat` | New externally visible behavior |
| `fix` | A correction to existing behavior |
| `refactor` | Internal restructuring without behavior changes |
| `perf` | Performance improvements |
| `test` | Test-only changes |
| `docs` | Documentation-only changes |
| `build` | Build or compilation configuration |
| `ci` | Continuous integration changes |
| `chore` | Repository maintenance that does not fit another type |
| `revert` | Reverting a previous commit |

### Scopes

Choose one scope based on the stable owner of the change:

- `mobile`: Expo/React Native client, navigation, features, or mobile design system.
- `backend`: NestJS API, authentication integrations, Prisma, or backend tests.
- `repo`: Cross-application repository configuration or tooling.
- `docs`: Documentation that does not belong to a specific application.
- `ci`: CI/CD workflow configuration.
- `deps`: Dependency updates without a product or domain behavior change.

For a change that touches both applications, use `repo` only when the change is genuinely cross-cutting. Otherwise, split the work so each commit has one clear owner.

### Traceability

Include the Jira key in the commit body or pull request body when the work is linked to a ticket. Do not put the ticket key in the type, scope, or subject.

For commits that need additional context, use:

```text
docs(backend): document API contribution rules

Explain the required commit and pull request conventions for backend work.

Refs:
- MAB-4
```

For pull requests, include the ticket under a `Work Items` section in the body:

```markdown
## Work Items

- MAB-4
```

The pull request title follows the same Conventional Commits format and must not include the Jira key.

## Branch Naming

Create a short-lived branch from the latest `main`. Include only the change type
and Jira key:

```text
<type>/<TICKET>
```

For MAB-15, use:

```text
feat/MAB-15
```

Use the same type vocabulary as commits. The standard branch prefixes are
`feat`, `fix`, and `chore`:

```text
feat/MAB-123
fix/MAB-124
chore/MAB-125
```

Keep branches focused and short-lived. Do not commit directly to `main`, and do
not include the commit scope in the branch name. The scope and subject belong in
the commit or pull request title.

## Pull Request Workflow

Use this flow for every change:

1. Create a branch from the latest `main` using the naming convention above.
2. Keep commits focused and use the Conventional Commits format.
3. Push the branch and open a pull request against `main`.
4. Open the pull request with a non-empty description and complete the pull
   request template, including the Jira work item, scope, tests, and evidence.
5. Request cross-review from at least one teammate. For shared repository rules,
   coordinate with the Frontend owner and Marcos when applicable.
6. Address review comments and wait for all required checks to pass.
7. Merge only after approval and green checks, using **Squash and merge**.
8. Delete the remote branch after merging.

### Pull Request Template

The repository uses [`.github/pull_request_template.md`](.github/pull_request_template.md).
Every pull request must include:

- The Jira ticket reference under `Work Items`, for example `MAB-15` or a link
  to the ticket.
- A concise description of what changed and why, including any out-of-scope
  work.
- Validation commands and their results.
- Screenshots, logs, or other evidence when the change affects behavior or UI.
- Any known limitations, follow-up work, or deployment considerations.

## Main Protection and Required Checks

`main` must be the protected integration branch. Repository administrators must
configure the corresponding GitHub branch protection rule with these settings:

- Require a pull request; direct pushes are not allowed.
- Require at least one approving reviewer who is not the author.
- Dismiss stale approvals when new commits are pushed.
- Require conversation resolution before merging.
- Require the repository validation checks to pass:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run build`
  - `npm test`
- Require branches to be up to date before merging when the GitHub checks are
  configured for this repository.
- Allow only **Squash and merge** for pull requests.

These repository settings require GitHub administrator or maintainer access and
cannot be enforced by a contributor through this document alone. If a setting
is unavailable, record the restriction in the pull request and ask a repository
administrator to apply it.

The documented commands use the root npm workspace scripts and must be run with
the Node.js and npm versions declared in the root `package.json`.

Until GitHub Actions exposes these commands as status checks, they are local
validation requirements rather than selectable required checks in branch
protection. The CI workflow and its status-check names are tracked separately
from this documentation.

## Complete Jira-to-PR Example

For MAB-15, the complete traceable flow is:

```text
Jira MAB-15
  -> feat/MAB-15
  -> docs(repo): define branch and review strategy
  -> Pull request to main
  -> required checks + cross-review
  -> squash merge to main
```

## Examples

Valid:

```text
feat(mobile): add medication reminder form
fix(backend): reject expired authentication tokens
test(backend): cover reminder creation validation
docs(repo): document local development commands
chore(deps): update Expo dependencies
```

Invalid:

```text
MAB-4 docs: add contribution rules
feat(MAB-4): add medication reminder form
update backend code
feat(backend): things
```

The first two examples put the ticket in the title or scope. The last two do not follow the required format or provide a meaningful subject.

## Definition of Done

A contribution is done when the ticket scope is implemented, affected
documentation and links are consistent, no secrets are included, migrations
are preserved, and relevant validation passes. The pull request must record
the commands run, warnings or environment blockers, and any out-of-scope work.
Merging requires approval, green checks, and **Squash and merge**, as described
above.
