import { validateDisposableDatabaseTarget } from '../../src/integrations/database/reset-guard';

const databaseVariable = 'INTEGRATION_DATABASE_URL';
const confirmationVariable = 'INTEGRATION_DATABASE_CONFIRMATION';

/** Requires and validates the shared disposable integration database target. */
export function requireIntegrationDatabaseUrl(): string {
  const databaseUrl = process.env[databaseVariable];

  if (!databaseUrl) {
    throw new Error(
      `[integration-testing] ${databaseVariable} is required to run this PostgreSQL ` +
        'integration suite. ' +
        'The suite was selected but its database configuration is missing.',
    );
  }

  if (process.env.NODE_ENV !== 'test') {
    throw new Error(
      '[integration-testing] NODE_ENV=test is required for PostgreSQL integration suites.',
    );
  }

  validateDisposableDatabaseTarget({
    environment: process.env.NODE_ENV,
    databaseUrl,
    confirmation: process.env[confirmationVariable],
    confirmationName: confirmationVariable,
  });

  return databaseUrl;
}
