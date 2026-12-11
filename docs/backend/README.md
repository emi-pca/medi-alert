# Medi Alert API

API backend construida con NestJS para la gestión de usuarios, autenticación, emergencias, personal paramédico y operación de ambulancias.

## Requisitos

- Node.js 22.13+
- npm 10+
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

### 3) Reset + migración + seed completo (destructivo; no forma parte de la validación)

```bash
npm run db:setup --workspace apps/backend
```

`db:setup` elimina migraciones locales, resetea la base de datos, crea migración inicial y ejecuta seeders.

## Seeders

Seeders registrados en `src/integrations/database/seeders/seeder.migration.ts`:

- Roles
- EPS (`InsuranceProvider`)
- Empresas prestadoras (`Company`)

Ejecución directa de seeders:

```bash
ts-node -r tsconfig-paths/register src/integrations/database/seeders/seed.ts
```

## Scripts disponibles

```bash
npm run build         # Compila la aplicación
npm run start         # Ejecuta en modo estándar
npm run start:dev     # Ejecuta con watch
npm run start:debug   # Ejecuta con debug + watch
npm run start:prod    # Ejecuta build de producción
npm run lint          # Ejecuta ESLint sin modificar archivos
npm run test          # Tests unitarios
npm run test:watch    # Tests en watch
npm run test:cov      # Coverage
npm run test:e2e      # Tests e2e
npm run db:setup      # Reset + migración + seed
```

## Flujo recomendado de desarrollo

1. Copiar `apps/backend/env/.env.example` a `apps/backend/env/.env.development`.
2. Ejecutar `npm install` desde la raíz.
3. Ejecutar `npm run prisma:generate` si el cliente no está generado.
4. Ejecutar `npm run dev:backend`.

## Notas

- Si cambias `schema.prisma`, vuelve a generar cliente Prisma.
- Si aparecen errores de tipos en `@prisma/client`, ejecuta de nuevo `prisma generate`.
- `db:setup` es destructivo para la base local.
