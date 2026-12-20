# Database Integrity Policies

## Implemented in MAB-31

MAB-31 adds indexes for every non-unique foreign key used by the current
relational model. Existing primary-key and unique indexes are not duplicated.
The physical table names and identifier types remain unchanged, including the
quoted `Vehicle` table and the existing `TEXT` and `UUID` keys.

The migration also adds a PostgreSQL `CHECK` constraint for
`Paramedic.yearsExperience`: the value may be `NULL`, but when present it must
be greater than or equal to zero.

This `CHECK` is intentionally owned by the SQL migration because Prisma does
not model PostgreSQL checks in `schema.prisma`. Future migration reviews must
verify that `paramedic_yearsExperience_non_negative` still exists in
`pg_constraint`; the migration must not be regenerated or replaced in a way
that drops it.

The previous `CASCADE` policies from `User` to `Address`, `Patient`,
`Paramedic`, and `Driver` are replaced with `RESTRICT`. The current backend
uses `deletedAt` for user lifecycle management and has no hard-delete user use
case. Restricting physical deletion protects profiles and clinical/operational
records from accidental cascade deletion. Existing rows are not changed by
this policy migration.

All other existing policies are preserved: mandatory ownership relationships
remain `RESTRICT`, optional references remain `SET NULL`, and identifier
updates remain `CASCADE`.

## Application and transaction rules

PostgreSQL enforces keys, foreign keys, uniqueness, indexes, and simple checks.
Application services and transactions must enforce cross-entity rules that are
not represented by the current schema, including role/profile compatibility,
company consistency across fleet resources, paramedic availability, and state
transitions.

## Future integrity rules

The following rules remain pending until their MAB-26/MAB-8 entities exist:

- `EmergencyAssignment`: only `ACCEPTED` is an active assignment. `OFFERED`
  may coexist. A future partial unique index should prevent more than one
  `ACCEPTED` assignment per emergency and per paramedic; `ACTIVE` is not a
  valid MAB-26 assignment status.
- Beneficiaries must reference either a registered patient or a validated
  unregistered beneficiary record, but never both sources of truth.
- Notification recipients must reference a valid patient or paramedic role and
  must belong to the emergency context when required by the application flow.
- Location coordinates require valid latitude and longitude ranges and must be
  stored together.
- Care records require a valid emergency and patient/beneficiary context; an
  in-progress record must remain persistable without a final outcome.

These constraints are documented only. MAB-31 does not create the pending
entities or implement MAB-8, MAB-9, or MAB-42 responsibilities.

## Migration safety

The migration is additive except for the explicit foreign-key policy change.
It does not rewrite primary keys, unique identity constraints, or previous
migrations. It must be deployed only after checking for invalid negative
experience values and after validating the existing database backup strategy.

The isolated validation is reproducible with the repository workflow:

```bash
NODE_ENV=test DATABASE_URL="$DATABASE_URL" \
  npm run prisma:migrate:deploy --workspace apps/backend

NODE_ENV=test DATABASE_URL="$DATABASE_URL" DEMO_SEED_CONFIRMATION=YES \
  npm run prisma:seed:demo --workspace apps/backend
NODE_ENV=test DATABASE_URL="$DATABASE_URL" DEMO_SEED_CONFIRMATION=YES \
  npm run prisma:seed:demo --workspace apps/backend
```

After deployment, verify the index names, the check constraint, and the
`RESTRICT` behavior using `pg_indexes`, `pg_constraint`, and a transactionally
rolled-back delete/invalid-insert probe on the isolated database.
