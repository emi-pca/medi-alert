// Copyright (c) 2026, Emily Machuca

import { validateConfiguration } from './configuration';

describe('validateConfiguration', () => {
  const validConfiguration = {
    NODE_ENV: 'test',
    PORT: '3001',
    DATABASE_URL: 'postgresql://user:password@localhost:5432/medi_alert_test',
    COGNITO_CLIENT_ID: 'local-client-id',
    COGNITO_USER_POOL_ID: 'us-east-1_localpool',
    COGNITO_CLIENT_SECRET: 'local-client-secret',
    COGNITO_REGION: 'us-east-1',
  };

  it('returns typed and normalized configuration for valid values', () => {
    expect(validateConfiguration(validConfiguration)).toEqual({
      ...validConfiguration,
      PORT: 3001,
    });
  });

  it('rejects a missing required variable without exposing values', () => {
    const configuration = { ...validConfiguration, DATABASE_URL: undefined };

    expect(() => validateConfiguration(configuration)).toThrow('DATABASE_URL is required.');
    expect(() => validateConfiguration(configuration)).not.toThrow('password');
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
