import { requireIntegrationDatabaseUrl } from './integration-environment';

const originalEnvironment = { ...process.env };

describe('integration database environment', () => {
  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnvironment)) delete process.env[key];
    }
    Object.assign(process.env, originalEnvironment);
  });

  it('accepts the configured disposable test database', () => {
    process.env.NODE_ENV = 'test';
    process.env.INTEGRATION_DATABASE_URL = 'postgresql://user@127.0.0.1:55432/medi_alert_test';
    process.env.INTEGRATION_DATABASE_CONFIRMATION = 'YES';

    expect(requireIntegrationDatabaseUrl()).toBe(process.env.INTEGRATION_DATABASE_URL);
  });

  it.each([
    [
      'development environment',
      'development',
      'postgresql://user@127.0.0.1:55432/medi_alert_test',
      'YES',
    ],
    ['non-loopback host', 'test', 'postgresql://user@database.example/medi_alert_test', 'YES'],
    ['non-allowlisted database', 'test', 'postgresql://user@127.0.0.1:55432/other_database', 'YES'],
    [
      'missing confirmation',
      'test',
      'postgresql://user@127.0.0.1:55432/medi_alert_test',
      undefined,
    ],
  ])('rejects an unsafe %s before any database connection', (_, environment, url, confirmation) => {
    process.env.NODE_ENV = environment;
    process.env.INTEGRATION_DATABASE_URL = url;
    process.env.INTEGRATION_DATABASE_CONFIRMATION = confirmation;

    expect(() => requireIntegrationDatabaseUrl()).toThrow();
  });
});
