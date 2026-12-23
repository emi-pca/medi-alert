/**
 * Requires an integration database variable when an integration suite is
 * explicitly selected. Unit and E2E configurations do not load this helper.
 */
export function requireIntegrationDatabaseUrl(variableName: string): string {
  const databaseUrl = process.env[variableName];

  if (!databaseUrl) {
    throw new Error(
      `[integration-testing] ${variableName} is required to run this PostgreSQL ` +
        'integration suite. ' +
        'The suite was selected but its database configuration is missing.',
    );
  }

  return databaseUrl;
}
