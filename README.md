# MediAlert

Monorepo npm para MediAlert, con una aplicación móvil Expo/React Native y una API NestJS independiente.

## Requisitos

- Node.js 22.13+ and less than 23
- npm 10 or 11
- PostgreSQL local para ejecutar el backend

## Instalación

Desde la raíz:

```bash
npm install
```

El workspace mantiene un único `package-lock.json`. Las dependencias incompatibles de cada toolchain permanecen declaradas en su aplicación.

## Desarrollo

```bash
npm run dev:mobile   # Expo en apps/mobile
npm run dev:backend  # NestJS con watch en apps/backend
```

Configure the examples first; do not add real credentials to the repository:

- `cp apps/mobile/.env.example apps/mobile/.env.local`
- `cp apps/backend/env/.env.example apps/backend/env/.env.development`

No uses credenciales de producción. Para preparar el cliente Prisma sin modificar la base de datos:

```bash
npm run prisma:generate
```

## Validación

```bash
npm run lint
npm run typecheck
npm run build
npm test
```

These commands run from the repository root and use the workspace scripts:

- `npm run lint`: Backend and Mobile lint; currently completes without errors, with two Backend line-length warnings.
- `npm run typecheck`: typechecks the applications; currently passes.
- `npm run build`: builds the Backend; currently passes.
- `npm test`: runs the Backend and Mobile suites; currently passes.

`npm run test:backend`, `npm run test:mobile`, `npm run test:coverage`
(Backend), `npm run test:design-system:coverage` and `npm run test:logic:coverage`
(Mobile, see [`apps/mobile/README.md`](apps/mobile/README.md)), and
`npm run prisma:generate` are also available. `npm run test:e2e` is declared
for the Backend but requires an e2e configuration that does not yet exist in
the repository.

Do not run `npm run db:setup` as part of installation or validation: it removes
local migrations and resets the database. Migrations are historical artifacts
and must be preserved.

## Estructura

```text
apps/
  mobile/   Expo, navegación, design system y adaptadores de API
  backend/  NestJS, integraciones, Prisma y migraciones
docs/       documentación consolidada
```

See [`docs/README.md`](docs/README.md), [`AGENTS.md`](AGENTS.md), and
[`CONTRIBUTING.md`](CONTRIBUTING.md) for repository documentation and rules.
Backend-specific conventions are in
[`docs/backend/development-standards.md`](docs/backend/development-standards.md).
La referencia visual oficial es [Magic Patterns - Pantallas](https://www.magicpatterns.com/c/3dddenub7c1rpreabml4zq/preview?hideToolbar=true&path=%2Fpantallas).

El Design System vive en `apps/mobile/src/design-system`. Su catálogo interno se encuentra en `src/design-system/catalog` y debe montarse únicamente desde un harness de desarrollo. La documentación técnica está en [`docs/design/`](docs/design/).
