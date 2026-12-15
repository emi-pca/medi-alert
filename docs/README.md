# MediAlert documentation

Documentation is centralized here and grouped by ownership:

- [`architecture.md`](architecture.md): monorepo boundaries and dependency rules.
- [`backend/README.md`](backend/README.md): backend setup, Prisma workflow, and API application notes.
- [`backend/development-standards.md`](backend/development-standards.md): conventions for new and changed Backend code.
- [`backend/error-handling.md`](backend/error-handling.md): global exception handling, response contract, and security rules.
- [`backend/dto-validation.md`](backend/dto-validation.md): DTO validation, nullability, transformation, and input security policy.
- [`backend/architecture/decisions/`](backend/architecture/decisions/): versioned Backend Architecture Decision Records (ADRs).
- [`backend/architecture/dependency-boundaries.md`](backend/architecture/dependency-boundaries.md): current module inventory and dependency rules.
- [`mobile/`](mobile/): mobile architecture, dependency rules, navigation, state, configuration, testing strategy, and [naming conventions](mobile/naming-conventions.md).
- [`mobile/decisions/`](mobile/decisions/README.md): versioned mobile Architecture Decision Records (ADRs).
- [`mobile-home/`](mobile-home/): existing mobile architecture, requirements, design inventory, API inventory, roadmap, and testing notes.
- [`backend/reference/`](backend/reference/): existing project reference material and diagrams.

The mobile design system remains source code under `apps/mobile/src/design-system`; this directory contains its audit documentation, not a replacement implementation.
