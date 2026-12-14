# Contributing to MediAlert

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

Name branches with the Conventional Commit type and the Jira key only:

```text
<type>/<TICKET>
```

For MAB-4, use:

```text
docs/MAB-4
```

Do not include the commit scope or subject in the branch name. The scope and subject belong in the commit or pull request title.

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
