# MediAlert

Monorepo npm para MediAlert, con una aplicación móvil Expo/React Native y una API NestJS independiente.

## Requisitos

- Node.js 22.13+ (use `.nvmrc`)
- npm 10+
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

Configura primero los ejemplos:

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

`npm test` ejecuta las suites iniciales de backend y mobile. No ejecutes `db:setup` como parte de la instalación o validación: es destructivo para la base local.

## Estructura

```text
apps/
  mobile/   Expo, navegación, design system y adaptadores de API
  backend/  NestJS, integraciones, Prisma y migraciones
docs/       documentación consolidada
```

Consulta [`docs/README.md`](docs/README.md) y [`AGENTS.md`](AGENTS.md) para las reglas arquitectónicas. La referencia visual oficial es [Magic Patterns - Pantallas](https://www.magicpatterns.com/c/3dddenub7c1rpreabml4zq/preview?hideToolbar=true&path=%2Fpantallas).

El Design System vive en `apps/mobile/src/design-system`. Su catálogo interno se encuentra en `src/design-system/catalog` y debe montarse únicamente desde un harness de desarrollo. La documentación técnica está en [`docs/design/`](docs/design/).
