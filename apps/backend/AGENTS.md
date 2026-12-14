# Backend Application Rules

- Keep NestJS modules, integrations, Prisma schema, migrations, and seeders inside `apps/backend`.
- Controllers define HTTP transport; services coordinate use cases; repositories and integrations isolate infrastructure.
- Use DTOs plus validation at request boundaries and dependency injection for replaceable collaborators.
- Do not expose Prisma models or database concerns as a mobile dependency; API contracts are the only cross-application boundary.
- Configuration is loaded from `env/.env.<NODE_ENV>`. Commit only `env/.env.example` with placeholders.
- Never run `db:setup` during repository validation. Never delete migrations or use production credentials.

The detailed Backend conventions for naming, TypeScript, NestJS, REST, persistence, testing, security, and documentation are maintained in [`docs/backend/development-standards.md`](../../docs/backend/development-standards.md). New and changed Backend code MUST follow that document; existing deviations are tracked there as follow-up work.
