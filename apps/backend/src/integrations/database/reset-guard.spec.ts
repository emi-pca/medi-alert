import {
  validateDisposableDatabaseTarget,
  validateResetTarget,
  type ResetGuardInput,
} from './reset-guard';
import { loadDatabaseEnvironment } from './database-environment';

const validInput: ResetGuardInput = {
  environment: 'development',
  databaseUrl: 'postgresql://user@127.0.0.1:5432/medi_alert_local',
  confirmation: 'YES',
};

describe('validateResetTarget', () => {
  it('accepts an explicitly confirmed disposable local database', () => {
    expect(validateResetTarget(validInput)).toEqual({
      databaseName: 'medi_alert_local',
      hostname: '127.0.0.1',
      port: '5432',
    });
  });

  it.each([
    ['production environment', { environment: 'production' }],
    ['missing confirmation', { confirmation: undefined }],
    ['non-loopback host', { databaseUrl: 'postgresql://user@db.internal/medi_alert_local' }],
    ['non-disposable database', { databaseUrl: 'postgresql://user@127.0.0.1/medi_alert' }],
    ['non-PostgreSQL URL', { databaseUrl: 'mysql://user@127.0.0.1/medi_alert_local' }],
  ])('rejects a %s', (_description, override) => {
    expect(() => validateResetTarget({ ...validInput, ...override })).toThrow();
  });
});

describe('loadDatabaseEnvironment', () => {
  const originalNodeEnvironment = process.env.NODE_ENV;
  const originalDatabaseUrl = process.env.DATABASE_URL;

  afterEach(() => {
    if (originalNodeEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnvironment;

    if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalDatabaseUrl;
  });

  it('uses the injected URL as the effective Prisma configuration', () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = 'postgresql://user@127.0.0.1:55432/medi_alert_test';

    expect(loadDatabaseEnvironment()).toEqual({
      environment: 'test',
      databaseUrl: process.env.DATABASE_URL,
    });
  });

  it('fails when the selected environment has no URL or environment file', () => {
    process.env.NODE_ENV = 'mab28_missing_environment';
    delete process.env.DATABASE_URL;

    expect(() => loadDatabaseEnvironment()).toThrow(/DATABASE_URL is not injected/);
  });
});

describe('demo seed database guard', () => {
  it('accepts an explicitly confirmed development demo seed target', () => {
    expect(
      validateDisposableDatabaseTarget({
        environment: 'development',
        databaseUrl: 'postgresql://user@127.0.0.1:5432/medi_alert_local',
        confirmation: 'YES',
        confirmationName: 'DEMO_SEED_CONFIRMATION',
      }),
    ).toMatchObject({ databaseName: 'medi_alert_local' });
  });

  it('rejects demo seeds outside authorized environments', () => {
    expect(() =>
      validateDisposableDatabaseTarget({
        environment: 'production',
        databaseUrl: 'postgresql://user@127.0.0.1:5432/medi_alert_local',
        confirmation: 'YES',
        confirmationName: 'DEMO_SEED_CONFIRMATION',
      }),
    ).toThrow();
  });
});
