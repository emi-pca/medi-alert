import dotenv from 'dotenv';
import path from 'node:path';

export type DatabaseEnvironment = {
  environment: string;
  databaseUrl: string;
};

/**
 * Resolves the same effective database configuration used by Prisma CLI and
 * the protected local reset command. Injected values always take precedence.
 */
export function loadDatabaseEnvironment(): DatabaseEnvironment {
  const environment = process.env.NODE_ENV?.trim() || 'development';
  const environmentFile = path.resolve(__dirname, '../../..', `env/.env.${environment}`);

  if (!process.env.DATABASE_URL?.trim()) {
    const result = dotenv.config({ path: environmentFile });

    if (result.error) {
      throw new Error(`DATABASE_URL is not injected and ${environmentFile} could not be loaded.`);
    }
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error(`DATABASE_URL is required for the ${environment} environment.`);
  }

  return { environment, databaseUrl };
}
