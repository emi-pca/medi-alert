# MediAlert API

For the implemented local authentication contract, Mobile setup, security
handoff, and Postman assets, see [`mab-44-mobile-handoff.md`](mab-44-mobile-handoff.md)
and [`postman/`](postman/).

For the MAB-38 JWT security rules and compliance matrix, see
[`mab-38-jwt-security.md`](mab-38-jwt-security.md).

For the MAB-39 Cognito refresh flow and evidence matrix, see
[`mab-39-cognito-refresh.md`](mab-39-cognito-refresh.md).

For MAB-43 logout and session revocation behavior, see
[`mab-43-session-revocation.md`](mab-43-session-revocation.md).

For MAB-40 authorization guards and the role matrix, see
[`mab-40-authorization.md`](mab-40-authorization.md).

For MAB-41 public registration policy, see
[`mab-41-registration-policy.md`](mab-41-registration-policy.md).

For MAB-42 provisioning reconciliation and state transitions, see
[`mab-42-provisioning-reconciliation.md`](mab-42-provisioning-reconciliation.md).

API backend construida con NestJS para la gestión de usuarios, autenticación, emergencias, personal paramédico y operación de ambulancias.

## Requisitos

- Node.js 22.13+ and less than 23
- npm 10 or 11
- PostgreSQL 14+

## Stack

- NestJS 11
- Prisma ORM
- PostgreSQL
- class-validator / class-transformer
- i18n (`nestjs-i18n`)

## Estructura base

```txt
src/
  integrations/
    database/
      prisma/
        schema.prisma
      prisma.config.ts
      seeders/
env/
  .env.development
```

## Variables de entorno

Este proyecto carga variables desde:

- `env/.env.development`

Variable mínima requerida:

```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/tu_base_de_datos"
```

The `apps/backend/env/.env.example` file also includes the Cognito placeholders
used by the authentication integrations. Copy it to
`apps/backend/env/.env.development` and replace the values locally only. Do not
commit secrets or production credentials.

### Environments

The selected environment determines which file NestJS loads from `env/`:

- `development` → `.env.development` for local development.
- `test` → `.env.test` for automated tests and isolated test services.
- `demo` → `.env.demo` for a non-production demonstration environment.
- `production` → `.env.production` for a separately managed deployment.

Each environment must provide the variables listed in `.env.example`. Keep
these files local or managed by the deployment platform; only placeholders
belong in the repository. Configuration is validated before the application
container starts, and validation errors identify the variable and expected
format without printing its value.

## Instalación

Desde la raíz del monorepo:

```bash
npm install
```

## Levantar proyecto en desarrollo

```bash
npm run dev:backend
```

## Base de datos (Prisma)

### 1) Generar cliente Prisma

```bash
npm run prisma:generate
```

### 2) Crear/aplicar migración (solo desarrollo y con revisión explícita)

```bash
npx prisma migrate dev --name init --config apps/backend/src/integrations/database/prisma.config.ts
```

### 3) `db:setup` (destructive; do not run during installation or validation)

```bash
npm run db:setup --workspace apps/backend
```

`db:setup` removes local migrations, resets the database, creates an initial
migration, and runs seeders. Do not use it as routine setup: preserve existing
migrations and run Prisma steps explicitly when a development task requires
them.

## Seeders

Seeders registrados en `src/integrations/database/seeders/seeder.migration.ts`:

- Roles
- EPS (`InsuranceProvider`)
- Empresas prestadoras (`Company`)

Run seeders directly from `apps/backend`:

```bash
cd apps/backend
ts-node -r tsconfig-paths/register src/integrations/database/seeders/seed.ts
```

## Scripts disponibles

```bash
npm run build          # Build the application
npm run typecheck      # Typecheck without emitting files
npm run lint           # ESLint without modifying files
npm run test           # Unit tests
npm run test:watch     # Watch mode
npm run test:cov       # Coverage
npm run test:e2e       # Declared; e2e configuration pending
npm run start          # Standard mode
npm run start:dev      # Watch mode
npm run start:debug    # Debug + watch mode
npm run start:prod     # Run the production build
npm run db:setup       # DESTRUCTIVE: reset + migration + seed
npm run prisma:generate # Generate the Prisma client
```

From the repository root, the recommended equivalents are `npm run lint`,
`npm run typecheck`, `npm run build`, `npm run test:backend`, and
`npm run test:coverage`. In the latest validation, lint completed without
errors (with two pre-existing line-length warnings), typecheck and build
passed, and the unit suite passed.

## Flujo recomendado de desarrollo

1. Copiar `apps/backend/env/.env.example` a `apps/backend/env/.env.development`.
2. Ejecutar `npm install` desde la raíz.
3. Ejecutar `npm run prisma:generate` si el cliente no está generado.
4. Ejecutar `npm run dev:backend`.

For a complete contribution, follow [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
and apply the normative rules in
[`development-standards.md`](development-standards.md). El README raíz
The root README describes monorepo validation.

## Notas

- Si cambias `schema.prisma`, vuelve a generar cliente Prisma.
- Si aparecen errores de tipos en `@prisma/client`, ejecuta de nuevo `prisma generate`.
- `db:setup` is destructive to the local database and must not be part of
  validation.
