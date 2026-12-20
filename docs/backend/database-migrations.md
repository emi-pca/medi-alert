# Safe Prisma Migration Workflow

## Scope

This document defines the safe workflow for PostgreSQL migrations in MediAlert. It preserves the initial migration and separates schema validation, client generation, migration creation, migration deployment, status checks, and seed execution.

The relational changes approved in MAB-26 are intentionally not included here. They must be introduced only after this workflow is validated by MAB-28.

## Commands

Run commands from the repository root with the backend workspace selected:

```bash
npm run prisma:validate --workspace apps/backend
npm run prisma:generate --workspace apps/backend
npm run prisma:migrate:create --workspace apps/backend -- --name describe_change
npm run prisma:migrate:dev --workspace apps/backend
npm run prisma:migrate:deploy --workspace apps/backend
npm run prisma:migrate:status --workspace apps/backend
npm run prisma:migrate:resolve --workspace apps/backend -- --applied 20260211195419_init
npm run prisma:seed --workspace apps/backend
npm run prisma:seed:demo --workspace apps/backend
```

`migrate:create` is development-only and must be reviewed before application. `migrate:deploy` is the command for test, demo, and production environments. `migrate:resolve` is an exceptional reconciliation tool for a migration whose database state has already been verified; it is not a rollback mechanism.

`db:setup` remains only as a compatibility alias for `migrate:dev` followed by `seed`; it no longer deletes migration files or resets the database.

## Environment selection

Injected `DATABASE_URL` values take precedence over local files. If no URL is injected, Prisma loads `env/.env.<NODE_ENV>`. A missing selected environment file or missing URL is an error. Prisma must never silently fall back to `.env.development` for another environment.

Tracked files contain placeholders only. Test, demo, and production credentials are supplied by the execution environment.

## Local reset safety

The reset command is guarded by all of these conditions:

- `NODE_ENV` is `development` or `test`.
- `DATABASE_URL` uses PostgreSQL.
- The hostname is loopback (`localhost`, `127.0.0.1`, or `::1`).
- The database name is allowlisted (`medi_alert_local` or `medi_alert_test`).
- `RESET_CONFIRMATION=YES` is explicitly provided.

The command never deletes migration files. It may invoke `prisma migrate reset --force` only after the guard passes.
The reset command uses the same shared environment resolver as `prisma.config.ts`, so its guard validates the effective `DATABASE_URL` selected by Prisma rather than reading a separate configuration source.

## Migration policy

Migrations are forward-only historical artifacts. The initial migration and `migration_lock.toml` must never be deleted or rewritten.

MAB-26 changes must follow expand-contract:

1. Add new tables, nullable columns, enums, and compatible indexes.
2. Backfill existing data with restartable and idempotent operations.
3. Deploy code that can read both old and new representations.
4. Validate foreign keys, checks, and backfilled values.
5. Enforce non-null and uniqueness constraints only after validation.
6. Remove legacy columns only in a later approved migration.

Production deployments require a verified backup and a restore rehearsal. Failed migrations must be diagnosed and corrected forward; already-applied migrations must not be edited.

## Seed policy

Seeds are independent from migrations and should be idempotent. Normal workflows run `prepare()` only. Seeder `revert()` methods are not part of setup, deployment, or validation.

`prisma:seed` runs reference data only. `prisma:seed:demo` runs reference data plus synthetic demo users and operational records. Demo seeds require `NODE_ENV=development` or `NODE_ENV=test`, an allowlisted disposable database, and `DEMO_SEED_CONFIRMATION=YES`. They do not call Cognito and do not store passwords, tokens, or external identity claims.

The current-schema demo dataset is limited to `User`, `Patient`, `MedicalHistory`, `Address`, `Paramedic`, `Driver`, `Vehicle`, `Ambulance`, `Emergency`, and `Notification`. `EmergencyContact`, emergency lifecycle records, assignments, location updates, care records, patient notification recipients, and payment entities remain pending until the approved MAB-26 schema changes are migrated.

## Verification

The migration workflow must be tested against:

1. An empty disposable PostgreSQL database.
2. A database created from the initial migration with synthetic users, profiles, companies, ambulances, emergencies, and notifications.

Both paths must preserve identifiers, row counts, foreign-key validity, migration history, and seed repeatability.

The incremental-path test uses a temporary copied migration directory and a temporary pending migration outside the repository. No artificial migration is added to the project history.
