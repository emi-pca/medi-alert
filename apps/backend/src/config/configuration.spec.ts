// Copyright (c) 2026, MediAlert

import { validateConfiguration } from './configuration';

describe('validateConfiguration', () => {
  const validConfiguration = {
    NODE_ENV: 'test',
    PORT: '3001',
    DATABASE_URL: 'postgresql://user:password@localhost:5432/medi_alert_test',
    AUTH_PROVIDER: 'cognito',
    COGNITO_CLIENT_ID: 'local-client-id',
    COGNITO_USER_POOL_ID: 'us-east-1_localpool',
    COGNITO_CLIENT_SECRET: 'local-client-secret',
    COGNITO_REGION: 'us-east-1',
  };

  it('returns typed and normalized configuration for valid values', () => {
    expect(validateConfiguration(validConfiguration)).toEqual({
      ...validConfiguration,
      PORT: 3001,
      SWAGGER_ENABLED: true,
      SWAGGER_PATH: 'docs',
    });
  });

  it('rejects a missing required variable without exposing values', () => {
    const configuration = { ...validConfiguration, DATABASE_URL: undefined };

    expect(() => validateConfiguration(configuration)).toThrow('DATABASE_URL is required.');
    expect(() => validateConfiguration(configuration)).not.toThrow('password');
  });

  it('accepts local mode without Cognito variables and requires local JWT settings', () => {
    const local = validateConfiguration({
      NODE_ENV: 'test',
      PORT: '3001',
      DATABASE_URL: 'postgresql://user:password@localhost:5432/medi_alert_test',
      AUTH_PROVIDER: 'local',
      JWT_ACCESS_SECRET: 'access-secret',
      JWT_ID_SECRET: 'id-secret',
      JWT_ISSUER: 'medi-alert-api',
      JWT_AUDIENCE: 'medi-alert-mobile',
    });

    expect(local.AUTH_PROVIDER).toBe('local');
    expect(local.COGNITO_CLIENT_ID).toBeUndefined();
    expect(local.JWT_ACCESS_TTL_SECONDS).toBe(900);
  });

  it('rejects an invalid provider instead of falling back', () => {
    expect(() => validateConfiguration({ ...validConfiguration, AUTH_PROVIDER: 'other' })).toThrow(
      'AUTH_PROVIDER must be local or cognito.',
    );
  });

  it('rejects a missing provider instead of selecting Cognito implicitly', () => {
    const withoutProvider = { ...validConfiguration, AUTH_PROVIDER: undefined };

    expect(() => validateConfiguration(withoutProvider)).toThrow('AUTH_PROVIDER is required.');
  });

  it('disables Swagger by default in production and accepts explicit configuration', () => {
    const production = validateConfiguration({ ...validConfiguration, NODE_ENV: 'production' });
    expect(production.SWAGGER_ENABLED).toBe(false);

    const configured = validateConfiguration({
      ...validConfiguration,
      SWAGGER_ENABLED: 'true',
      SWAGGER_PATH: 'openapi',
    });
    expect(configured).toMatchObject({ SWAGGER_ENABLED: true, SWAGGER_PATH: 'openapi' });
  });

  it('rejects an invalid Swagger enabled value', () => {
    expect(() => validateConfiguration({ ...validConfiguration, SWAGGER_ENABLED: 'yes' })).toThrow(
      'SWAGGER_ENABLED must be true or false.',
    );
  });

  it.each([
    ['PORT', { PORT: '0' }, 'PORT must be an integer between 1 and 65535.'],
    [
      'DATABASE_URL',
      { DATABASE_URL: 'mysql://localhost/medi_alert' },
      'DATABASE_URL must be a valid PostgreSQL connection URL.',
    ],
    [
      'COGNITO_REGION',
      { COGNITO_REGION: 'not-a-region' },
      'COGNITO_REGION must be a valid AWS region.',
    ],
    [
      'NODE_ENV',
      { NODE_ENV: 'staging' },
      'NODE_ENV must be one of development, test, demo, or production.',
    ],
  ])('rejects an invalid %s value', (_key, override, message) => {
    expect(() => validateConfiguration({ ...validConfiguration, ...override })).toThrow(message);
  });
});
