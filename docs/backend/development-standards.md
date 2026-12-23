# MediAlert Backend Development Standards

Status: normative reference for new and changed Backend code.

This document defines the conventions to use in `apps/backend`. It describes the
current architecture and tooling first, then records rules for future work. It
does not authorize a broad refactor of existing code. When current code differs
from a rule, the difference is recorded as technical debt and should be handled
through a focused ticket.

The keywords **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and **MAY** are
used in their usual normative sense.

## 1. Scope and source of truth

The Backend is an independently buildable NestJS application in the npm
workspace. The mobile application communicates with it through API contracts;
it must not import Backend source, Prisma models, or server-only dependencies.
The repository-level architecture rules are in [`docs/architecture.md`](../architecture.md)
and [`AGENTS.md`](../../AGENTS.md). This document specializes those rules for
Backend implementation and review.

The current toolchain is defined by:

- `apps/backend/package.json` — NestJS 11, Prisma 7, PostgreSQL, Cognito,
  Jest, Supertest, ESLint, Prettier, and npm scripts.
- `apps/backend/tsconfig.json` — NodeNext modules, path aliases, declaration
  output, `strictNullChecks`, and `noImplicitAny: false`.
- `apps/backend/eslint.config.mjs` — type-aware recommended TypeScript rules,
  Prettier integration, and the explicitly configured exceptions.
- `apps/backend/.prettierrc` — single quotes, trailing commas, and a 100-column
  print width.

When this document conflicts with an enforced tool configuration, the
configuration is the executable constraint until a separate configuration
change is approved. Do not silently change tooling as part of a feature or
documentation task.

## 2. Repository audit

### 2.1 Existing structure

The source tree currently separates feature modules from infrastructure
integrations:

```text
apps/backend/src/
  modules/                    # application-facing feature boundaries
    authentication/
    users/
    patients/
    analytics/
    app/
    i18n/
  integrations/               # external systems and persistence
    auth/
    database/
  i18n/                       # localized message resources
  main.ts                     # application bootstrap
```

Examples of the existing pattern are `AuthenticationModule` in
`src/modules/authentication/authentication.module.ts`, `UsersRepository` in
`src/modules/users/repository/users.repository.ts`, and `AuthModule` in
`src/integrations/auth/auth.module.ts`.

### 2.2 Conventions to preserve

- Use feature-oriented NestJS modules under `src/modules`.
- Keep Cognito and Prisma concerns under `src/integrations`.
- Inject replaceable collaborators through NestJS rather than constructing
  them inside application services. `AuthenticationService` depends on the
  `Authenticatable` contract and `UsersRepository`.
- Keep HTTP DTOs at the transport boundary. Controllers such as
  `AuthenticationController` receive DTOs and delegate to services.
- Use repositories to encapsulate persistence access. `UsersRepository` maps
  semantic operations such as `findByEmail` and `isPhoneRegistered` to Prisma.
- Map domain or integration failures to safe HTTP responses in exception
  filters. See `AuthenticationExceptionFilter`, `UserExceptionFilter`, and
  `AppExceptionFilter`.
- Use index files as the public export surface of a module or integration when
  one already exists, for example `src/modules/users/index.ts`.
- Keep database lifecycle, transactions, schema, migrations, and seeders under
  `src/integrations/database`.

### 2.3 Verified inconsistencies and follow-up work

These are findings from the current repository, not changes made by this task:

| Finding | Evidence | Treatment |
| --- | --- | --- |
| Controller name uses `KPisController` instead of `KpisController`. | `src/modules/analytics/sessions/kpis/controller/kpis.controller.ts` | Preserve until a focused rename is planned; all new symbols use the standard form. |
| Resource routes are declared with `@Controller()` and repeated paths such as `users/me` and `kpis/kpis`. | `src/modules/users/controller/user.controller.ts`, `src/modules/analytics/sessions/kpis/controller/kpis.controller.ts` | Do not change in this ticket. New endpoint design should follow the REST rules below and remain compatible with existing routes. |
| Both `service/` and `services/` directory names exist. | `src/modules/users/service`, `src/modules/authentication/services`, `src/modules/analytics/sessions/kpis/service` | Preserve existing paths; use `service/` for new code only where the owning module already follows it. |
| Prisma types are exposed through `@integrations/database`, but some services import directly from `@prisma/client`. | `src/integrations/database/index.ts`, `src/modules/patients/service/patient.service.ts` | New application code SHOULD use the integration boundary; migrate existing imports in a focused task. |
| The TypeScript compiler is not fully strict because `noImplicitAny` is false. | `apps/backend/tsconfig.json` | New code MUST avoid implicit or explicit unsafe types; enabling stricter flags is separate work. |
| `AppExceptionFilter` contains a `TODO: I10N`, and `UserExceptionFilter` logs with `console.log`. | `src/modules/app/filter/exception.filter.ts`, `src/modules/users/filter/exception.filter.ts` | Record as security/observability debt; do not alter behavior here. |
| Backend tests use separate unit, integration, and E2E Jest configurations. | `apps/backend/test/jest.*.config.cjs`, `docs/backend/testing-infrastructure.md` | Keep suite boundaries explicit and fail when required integration configuration is missing. |
| The Prisma mapping mixes singular, plural, and title-cased table names. | `src/integrations/database/prisma/schema.prisma` (`users`, `addresses`, `Vehicle`, etc.) | Preserve existing mappings and use the persistence rules for new schema work. |

## 3. Naming conventions

### 3.1 General rules

Use names that express the domain operation, not the implementation detail.
Avoid unexplained abbreviations. `DTO`, `HTTP`, `API`, `ID`, `URL`, `JWT`, and
`KPIs` are accepted domain abbreviations, but they follow the casing rules of
the symbol in which they appear.

| Element | Rule | Example |
| --- | --- | --- |
| Directories | `kebab-case`; group by feature or responsibility. | `exception-filter`, `insurance-provider` |
| TypeScript files | `kebab-case`; use a descriptive suffix. | `authentication.controller.ts` |
| Test files | Match the unit under test and end in `.spec.ts`; e2e files end in `.e2e-spec.ts`. | `app.service.spec.ts` |
| Classes | `PascalCase`. | `AuthenticationService`, `UserResponseDto` |
| Interfaces | `PascalCase` without an `I` prefix. | `Authenticatable`, `BaseSeeder` |
| Type aliases | `PascalCase`; add a semantic suffix only when useful. | `SignInResult`, `DatabaseTransaction` |
| Methods/functions | `camelCase`, verb-first. | `findByEmail`, `isPhoneRegistered` |
| Variables/properties/parameters | `camelCase`. | `refreshTokenParameters` |
| Constants | `UPPER_SNAKE_CASE` only for module-level immutable constants. | `DEFAULT_PAGE_SIZE` |
| Enums | `PascalCase`; members in `UPPER_SNAKE_CASE`. | `UserStatus.PENDING_CONFIRMATION` |
| Generic parameters | A meaningful `PascalCase` name, or `T` for an obvious single type. | `T`, `TResult` |
| Injection tokens | Use a descriptive `Symbol` or exported contract when a class cannot be used. | `AUTHENTICATABLE` |

Classes MUST use the framework or role suffix where applicable:

- `*Module`, `*Controller`, `*Service`, `*Repository`.
- `*Adapter` for an infrastructure implementation of a stable contract.
- `*Guard`, `*Interceptor`, `*Pipe`, `*Filter`, and `*Decorator` only when the
  class actually implements that NestJS role.
- `*Dto` for a transport data-transfer object. A domain/application parameter
  type SHOULD avoid the DTO suffix unless it is intentionally part of an
  existing public contract.
- `*Error` for typed application or integration errors.

Boolean names SHOULD read as a question: `isActive`, `hasAddress`,
`canRefresh`, or `shouldRetry`. Async methods do not need an `Async` suffix;
their `Promise` return type makes that fact explicit. Use `find` for nullable
lookups, `get` when absence is exceptional or impossible by contract, and
`create`, `update`, `delete`, or `remove` for mutations.

Use `snake_case` only where an external contract requires it, such as a
database identifier explicitly mapped with Prisma or a third-party payload.
Use `kebab-case` for URLs and file paths, not TypeScript identifiers.

### 3.2 DTOs, contracts, and exports

Transport DTOs MUST be classes when NestJS reflection, validation decorators,
or transformation is required. For example, `UpdateUserParametersDto` uses
`class-validator` and `class-transformer` at the HTTP boundary.

Use a `type` alias for a small internal data shape that has no decorators or
runtime identity, as in `CreateUserParametersDto` and `SignInResult`. Use an
`interface` for a replaceable capability or contract implemented by another
component, as in `Authenticatable` and `BaseSeeder`.

Response DTOs SHOULD expose a stable API shape and use a mapper such as
`UserResponseDto.from`; do not return Prisma records directly from controllers.

### 3.3 Error names

Errors MUST describe a stable application condition and MUST NOT expose a
provider or database implementation in a public response. Existing examples
include `UserNotFoundError`, `InvalidCredentialsError`, and
`DatabaseEntityConflictError`. Provider-specific errors belong in the
integration and are translated at the application boundary.

## 4. TypeScript standards

- Preserve the current NodeNext module settings and path aliases
  (`@modules/*`, `@integrations/*`, and `@foundation/*`).
- New code MUST compile without introducing implicit `any`, unsafe assertions,
  or unchecked external values. `noImplicitAny: false` is a compatibility fact,
  not permission to omit types.
- Prefer inference for local variables when the initializer communicates the
  type. Add explicit return types to public methods, exported functions,
  repository methods, and non-trivial callbacks.
- Use `unknown` for untrusted values and narrow it with a type guard. Use
  `any` only at an unavoidable third-party boundary and isolate it there.
- Use `never` for impossible branches or functions that always throw; do not
  use it to suppress a type error.
- Prefer discriminated unions for finite state-dependent shapes. Prefer a
  union or type alias for composition and an interface for a replaceable
  capability. Do not create a generic abstraction without a current consumer.
- Treat nullable values explicitly. Do not replace meaningful `null` with an
  empty string merely to avoid handling absence; response normalization must
  follow the established API contract.
- Prefer `readonly` constructor dependencies and immutable inputs. Do not
  mutate DTOs received from NestJS.
- Avoid type assertions. If an assertion is unavoidable, keep it next to the
  boundary and validate the value first. `as unknown as T` requires a comment
  explaining the external contract being enforced.
- Use `async`/`await` for sequential asynchronous work and return the promise
  directly when no `try/catch` or transformation is needed. Errors MUST be
  handled, translated, or allowed to propagate intentionally.
- Catch `unknown`, not `any`. Preserve the original error as a `cause` when
  mapping it to a safe application error.
- Use `import type` for type-only imports where it improves clarity or avoids
  runtime coupling. Do not import Prisma runtime types into modules that can
  depend on the integration export boundary.
- Keep exports deliberate. Each module or integration index SHOULD expose only
  contracts and components intended for consumers.

The current ESLint configuration permits explicit `any`, disables some unsafe
call checks, and warns rather than errors on floating promises and unsafe
arguments. Those are tool settings, not the desired coding standard; new code
should still satisfy the stricter behavior described above.

## 5. Architecture and dependency rules

MediAlert uses a modular monolith. Do not introduce Clean Architecture, DDD,
CQRS, Event Sourcing, microservices, or extra layers unless a concrete problem
and an approved design decision justify them.

### 5.1 Responsibilities

| Component | Owns | Must not own |
| --- | --- | --- |
| Module | Composition, providers, imports, and exports for one boundary. | Business logic or raw infrastructure calls. |
| Controller | HTTP routes, request DTOs, authentication/transport decorators, and response mapping. | Prisma queries, provider SDK calls, or multi-step business rules. |
| Application service | Use-case orchestration, business decisions, and application errors. | HTTP response construction or provider-specific SDK details. |
| Repository | Persistence queries and persistence-specific mapping for an aggregate/resource. | HTTP concerns or authentication-provider behavior. |
| Integration adapter | External SDK/database lifecycle and translation to an application contract. | Feature-specific HTTP behavior. |
| DTO | Input/output boundary shape and validation metadata. | Persistence logic or hidden side effects. |
| Mapper | Explicit conversion between transport, application, persistence, or provider shapes. | Unrelated orchestration. |
| Guard | Request admission/authentication/authorization decision. | General business workflows. |
| Exception filter | Translation of known failures into safe transport responses. | Recovery workflows or database mutations. |

### 5.2 Dependency direction

The permitted direction is:

```text
HTTP controller -> application service -> repository/contract
                                      -> integration contract
repository -> database integration
integration adapter -> external SDK or database client
```

Controllers MUST NOT depend directly on `Database`, Prisma clients, Cognito
clients, or AWS SDK services. Services SHOULD depend on repository or
integration contracts when substitution and testing benefit from the boundary.
Modules wire concrete implementations through NestJS providers.

Avoid circular module dependencies. `forwardRef` is an exception requiring a
documented reason; it MUST NOT be used to hide an unclear ownership boundary.

### 5.3 SOLID and patterns

Apply SOLID, DRY, KISS, YAGNI, separation of concerns, and dependency
inversion as design tests, not as a requirement to create classes. Use the
Repository, Adapter, Factory, Strategy, Mapper, or State Machine patterns only
when the problem requires the corresponding variation or boundary. A direct
function or service is preferred when it is clearer.

## 6. NestJS standards

- A module MUST declare its controllers, providers, imports, and exports
  explicitly. Export only contracts or providers required by another module.
- Use constructor injection and `private readonly` dependencies. Use a custom
  injection token when multiple implementations or a non-class contract must
  be selected.
- Controllers SHOULD be thin and should return a documented response DTO or a
  deliberate empty response. Keep route decorators and HTTP status decisions
  at the controller boundary.
- Validate request bodies with DTO decorators and the global `ValidationPipe`
  configured in `src/main.ts` (`whitelist`, `forbidNonWhitelisted`, `transform`,
  and `stopAtFirstError`). Do not rely on service-level validation as a
  substitute for boundary validation.
- Guards handle authentication and authorization before the use case. A guard
  MAY attach an authenticated principal to the request, but services must still
  enforce resource ownership and business authorization.
- Interceptors, middleware, and pipes MUST have one cross-cutting purpose and
  should be introduced only when the behavior belongs outside a use case.
- Exception filters MUST map known internal errors to stable HTTP status codes
  and safe localized messages. Never serialize raw provider, Prisma, SQL,
  token, or stack-trace details to a client.
- Configuration MUST be read through `ConfigService` and the existing
  `env/.env.<NODE_ENV>` convention. Secrets remain outside source control.
- Lifecycle hooks such as `OnModuleInit` and `OnModuleDestroy` belong in
  integration services that own the resource, as `Database` does.

## 7. REST API standards

### 7.1 Rules for new endpoints

- Resource paths SHOULD be plural nouns in kebab-case, for example
  `/users` and `/insurance-providers`; avoid verbs in paths.
- Use path parameters for resource identity, query parameters for filtering,
  sorting, and pagination, and request bodies for create/update commands.
- Use `GET` for safe retrieval, `POST` for creation or non-idempotent commands,
  `PUT` for complete replacement, `PATCH` for partial update, and `DELETE` for
  deletion. An operation is idempotent only when repeated requests have the
  same intended effect.
- Use `200` for a successful response with a body, `201` for creation, `202`
  only for accepted asynchronous work, and `204` for success without a body.
  Use `400`, `401`, `403`, `404`, `409`, and `422` according to the established
  error semantics rather than returning a generic success or server error.
- Keep request and response DTOs separate when their contracts or security
  properties differ. Never return passwords, refresh tokens, secrets, or raw
  persistence records.
- Pagination SHOULD use explicit `limit`/`offset` or a documented cursor
  convention. Filtering and ordering MUST be allowlisted and bounded.
- New public APIs SHOULD be versioned when a breaking contract is introduced.
  Existing unversioned routes are preserved; endpoint migration belongs to a
  separate ticket.
- OpenAPI decorators or an equivalent generated contract SHOULD document public
  routes, parameters, response bodies, and error responses when API
  documentation is introduced. Do not invent an OpenAPI setup in this ticket.

### 7.2 Current versus target behavior

The current controllers use routes such as `sign-in`, `users/me`, and
`kpis/kpis`, and several controllers use `@Controller()` without a shared
prefix. These are existing contracts. The rules above govern new endpoints and
future versioned improvements; they do not authorize changing existing routes.

## 8. Persistence and Prisma

- `schema.prisma`, migrations, Prisma configuration, and seeders are owned by
  `src/integrations/database`.
- New Prisma models and fields SHOULD use `PascalCase` model names,
  `camelCase` field names, and explicit `@@map`/`@map` only when the physical
  database naming contract requires it. Preserve existing mappings.
- Every new relation MUST declare its ownership, foreign key, optionality,
  delete behavior, and uniqueness deliberately. Add indexes for proven query
  paths or constraints, not speculatively.
- Prefer UUID identifiers where the existing model family uses them. Do not
  change identifier types or existing table mappings in a standards task.
- Use `createdAt` and `updatedAt` for auditable mutable records when consistent
  with the existing model. Use `deletedAt` only when the use case requires
  soft deletion and every read path handles it consistently.
- Repositories MUST encapsulate Prisma queries and return application-facing
  entities or explicit projections. Services MUST NOT issue ad hoc Prisma
  queries merely for convenience.
- Use transactions for multi-step writes that must commit or roll back as one
  unit. `Database.withTransaction` and the transaction already used by
  `UsersRepository.update` are the established mechanisms.
- Translate known Prisma failures at the database/application boundary. Do not
  expose Prisma error codes, SQL, or connection details in HTTP responses.
- Migrations are historical artifacts. Never delete, regenerate, or rewrite an
  existing migration as part of routine development. Seeders SHOULD be safe to
  rerun where possible, as the role and insurance-provider seeders are designed
  to be.

## 9. Automated testing standards

Jest configuration is centralized under `apps/backend/test`. Unit, integration,
and E2E suites have independent configurations, while the aggregate
configuration is used by the default test and coverage commands. Supertest is
used by the HTTP integration and E2E suites. PostgreSQL-dependent integration
suites fail explicitly when their required disposable database URL is missing;
they are not silently skipped.

### 9.1 Test types

- Unit tests isolate one service, mapper, guard, filter, or pure function and
  replace external collaborators with focused test doubles.
- Integration tests exercise a real module boundary or persistence adapter and
  use isolated, synthetic data and controlled infrastructure.
- End-to-end tests exercise the HTTP contract through NestJS and Supertest,
  including validation, authentication, status codes, and response shapes.

Name suites after the unit and cases after observable behavior:

```typescript
describe('UsersRepository.findByEmail', () => {
  it('returns the user with its address when the email exists', async () => {
    // Arrange -> Act -> Assert
  });
});
```

Tests MUST be deterministic, isolated, and independent of execution order.
Prefer factories and fixtures that make relevant data explicit. Use mocks for
collaborator behavior, stubs for fixed answers, and spies only when observing a
meaningful interaction is part of the contract. Do not assert private method
calls when the returned value, state transition, or emitted boundary behavior
is sufficient.

Each meaningful use case SHOULD cover success, expected failure, authorization
or validation failure where applicable, and relevant edge cases. Tests MUST use
synthetic data only and MUST NOT log credentials, tokens, or medical data.

The academic targets are at least **80% global coverage** and **90% coverage of
critical paths**. They are goals, not the current measured coverage. Coverage
must not be increased by adding trivial assertions or weakening behavior
checks.

## 10. Security and privacy

- Validate and normalize untrusted input at the HTTP boundary. Keep server-side
  authorization checks in the Backend even when the client hides a feature.
- Load credentials and tokens from environment/configuration providers. Never
  commit secrets, access tokens, private keys, passwords, or real medical data.
- Treat passwords, refresh tokens, JWTs, Cognito claims, and medical history as
  sensitive. Do not include them in logs, exception messages, test snapshots,
  fixtures, or responses.
- Log only the minimum operational context required for diagnosis. Prefer a
  structured logger with redaction when logging infrastructure is introduced;
  do not use ad hoc `console.log` in request paths.
- Map internal exceptions to safe localized messages. Preserve details in a
  controlled server-side diagnostic channel only when the logging policy
  permits it.
- Apply least privilege to database and cloud credentials. Configuration
  examples use placeholders, and local environment files remain untracked.
- Use only synthetic identities and clinical data in tests, demos, seeders, and
  documentation.

## 11. Documentation standards

Technical documentation and code examples MUST be written in technical English.
User-facing localized messages remain in the i18n resources under
`src/i18n`.

Use JSDoc/TSDoc when it explains a public contract, a non-obvious invariant,
security constraint, lifecycle requirement, or a decision that cannot be
expressed clearly in code. Document parameters, return values, thrown errors,
and side effects for public integration contracts. Do not write comments that
repeat an obvious method name or assignment.

Architectural decisions SHOULD link to the owning module and relevant
documentation. When a standard is not yet implemented, label it **Proposed** or
**Follow-up** rather than presenting it as current behavior.

## 12. Guidance for AI agents and reviewers

Before changing Backend code, an agent or developer MUST:

1. Read the root and Backend `AGENTS.md` files and the relevant architecture
   documentation.
2. Inspect the owning module, its direct collaborators, tests, and applicable
   configuration.
3. Preserve unrelated working-tree changes and avoid destructive database
   commands.
4. Keep changes within the ticket scope; do not rename existing symbols or
   refactor unrelated inconsistencies without explicit authorization.
5. Run targeted lint, typecheck, build, and tests appropriate to the change and
   report blocked validation honestly.

Reviewers SHOULD check dependency direction, input validation, error safety,
test determinism, privacy, and whether a new abstraction solves a demonstrated
problem. A standards violation in existing code is a follow-up finding unless
the current change explicitly owns its correction.

## 13. Follow-up backlog suggested by this audit

The following items are intentionally not implemented by MAB-16:

- Normalize the `KPisController` name and decide whether duplicated KPI route
  segments should be corrected through a versioned API change.
- Establish a consistent `service` versus `services` directory convention.
- Replace direct application imports from `@prisma/client` with the database
  integration boundary where appropriate.
- Define a structured, redacted logging policy and remove ad hoc console
  logging from exception paths.
- Complete i18n handling in `AppExceptionFilter`.
- Expand the separated suites toward the academic coverage targets without
  weakening assertions or excluding production code.
- Review existing Prisma physical table mappings and document any required
  compatibility constraints before changing them.

Each item requires its own scope, tests, and review. This document does not
change runtime behavior, routes, database schema, migrations, dependencies, or
tool configuration.
