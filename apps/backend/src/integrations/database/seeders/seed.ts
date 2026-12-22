// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database } from '../database';
import { SeederMigration } from './seeder.migration';
import { SeedExecutionError } from './error/seed-execution-error';
import { loadDatabaseEnvironment } from '../database-environment';
import { validateDisposableDatabaseTarget } from '../reset-guard';

/**
 * Seed entrypoint.
 *
 * Loads the environment file, validates the connection string,
 * runs the seeder migration, and closes the database connection.
 */
const includeDemoSeeds = process.argv.includes('--demo');

/**
 * Runs all registered seeders using the current DATABASE_URL.
 */
async function runSeeders() {
  const { environment, databaseUrl } = loadDatabaseEnvironment();

  if (includeDemoSeeds) {
    validateDisposableDatabaseTarget({
      environment,
      databaseUrl,
      confirmation: process.env.DEMO_SEED_CONFIRMATION,
      confirmationName: 'DEMO_SEED_CONFIRMATION',
    });
    if (process.env.AUTH_PROVIDER === 'local') {
      if (!process.env.DEMO_PATIENT_PASSWORD || !process.env.DEMO_PARAMEDIC_PASSWORD) {
        throw new Error(
          'DEMO_PATIENT_PASSWORD and DEMO_PARAMEDIC_PASSWORD are required in local mode.',
        );
      }
    }
  }

  const configService = new ConfigService({ DATABASE_URL: databaseUrl });
  const database = new Database(configService);
  try {
    await _executeSeeders(database, includeDemoSeeds);
  } finally {
    await database.$disconnect();
  }
}

async function _executeSeeders(database: Database, includeDemoSeeds: boolean): Promise<void> {
  try {
    if (includeDemoSeeds) {
      await SeederMigration.prepareDemo(database);
    } else {
      await SeederMigration.prepare(database);
    }
  } catch (error) {
    throw new SeedExecutionError('Seeder failed.', error);
  }
}

void runSeeders().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
