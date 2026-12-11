# Monorepo architecture

## Ownership

`apps/mobile` owns the Expo client, navigation, presentation, design system, and client-side API adapters. `apps/backend` owns HTTP endpoints, authentication integrations, application modules, persistence, Prisma migrations, and seeders.

The applications are independently buildable and deployable. Their only integration point is a versioned API contract. Shared source imports between them are prohibited; if a contract must be shared in the future, it should be introduced as an explicit, dependency-free package after an API contract decision.

## Dependency rules

1. Presentation depends on design-system primitives and feature use-case adapters, not infrastructure details.
2. Mobile never depends on NestJS, Prisma, PostgreSQL, AWS SDK server clients, or backend source paths.
3. Backend controllers depend on application services and DTOs, not directly on Prisma clients.
4. Backend integrations implement infrastructure ports and are wired through NestJS dependency injection.
5. The design system has no business rules, API calls, persistence, or backend imports.
6. The root workspace owns orchestration and the lockfile. Expo peer pins in the root devDependencies are toolchain resolution pins only; mobile remains the owner of the runtime application dependencies.

## Current compatibility decision

The imported applications are not version-aligned: mobile uses Expo 57 / React Native 0.86 / TypeScript 6, while backend uses NestJS 11 / Prisma 7 / TypeScript 5.7. Their dependencies therefore remain app-scoped. npm workspaces centralize installation, lockfile resolution, and commands without forcing an unsafe version convergence.

## Configuration and secrets

Runtime configuration is local-only. Use the checked-in examples as templates. No production credentials belong in the repository. Prisma migrations are historical source artifacts and must not be removed during consolidation.
