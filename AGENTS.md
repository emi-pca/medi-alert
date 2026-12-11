# MediAlert Engineering Rules

## Scope

This repository is an npm workspace monorepo containing two independent applications:

- `apps/mobile`: Expo/React Native client and its independent design system.
- `apps/backend`: NestJS API, authentication integrations, and Prisma persistence.

Do not create business features, redesign screens, or remove reusable mobile code during repository maintenance. The official visual reference is the Magic Patterns Pantallas preview linked from the root README.

## Architecture

- Mobile and backend communicate only through API contracts; never import source code, database models, or runtime dependencies across applications.
- Keep the design system under `apps/mobile/src/design-system` independent from feature and transport logic.
- Organize backend code by modules and integrations. Controllers handle transport, services handle use cases, repositories/integrations handle infrastructure, and DTOs define API boundaries.
- Prefer dependency inversion, strict typing, explicit interfaces, small cohesive modules, and deterministic tests.
- Keep Prisma schema, migrations, and seeders owned by the backend. Never delete or regenerate migrations as part of routine setup.
- Environment files are local-only. Commit examples with placeholders, never credentials.

## Workspace rules

- Use npm from the repository root. The root `package-lock.json` is authoritative.
- Run an application command through npm workspaces or from that application directory.
- Keep app-specific dependencies in the owning app when their toolchain versions differ.
- Do not introduce a second package manager or nested lockfile.

## Validation and safety

- Before changes, inspect `git status` and preserve unrelated user work.
- Run targeted lint, typecheck, build, and tests relevant to the change.
- Do not run `db:setup`, destructive database commands, or production deployments.
- Report commands that could not run because of missing credentials, services, or dependencies.
