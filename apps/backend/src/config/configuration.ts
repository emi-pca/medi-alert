// Copyright (c) 2026, MediAlert

/** Environments supported by the Backend configuration loader. */
export type AppEnvironment = 'development' | 'test' | 'demo' | 'production';

/**
 * Validated configuration consumed by the Backend application and integrations.
 *
 * The public keys intentionally match the environment variable names already
 * used by NestJS modules so existing ConfigService consumers remain compatible.
 */
export type AppConfiguration = {
  NODE_ENV: AppEnvironment;
  PORT: number;
  DATABASE_URL: string;
  AUTH_PROVIDER: 'local' | 'cognito';
  SWAGGER_ENABLED: boolean;
  SWAGGER_PATH: string;
  COGNITO_CLIENT_ID?: string;
  COGNITO_USER_POOL_ID?: string;
  COGNITO_CLIENT_SECRET?: string;
  COGNITO_REGION?: string;
  JWT_ACCESS_SECRET?: string;
  JWT_ID_SECRET?: string;
  JWT_ISSUER?: string;
  JWT_AUDIENCE?: string;
  JWT_ACCESS_TTL_SECONDS?: number;
  JWT_REFRESH_TTL_SECONDS?: number;
};

const ALLOWED_ENVIRONMENTS: readonly AppEnvironment[] = [
  'development',
  'test',
  'demo',
  'production',
];

/**
 * Validates and normalizes environment variables before NestJS creates the
 * application container.
 *
 * Error messages name the invalid key and expected shape only. They never
 * include environment values, which may contain passwords or client secrets.
 *
 * @param rawConfiguration - Values loaded from the selected env file and
 * process environment.
 * @returns A typed configuration with PORT converted to a number.
 * @throws {Error} When a required value is missing or has an invalid format.
 */
export function validateConfiguration(rawConfiguration: Record<string, unknown>): AppConfiguration {
  const environment = optionalString(rawConfiguration.NODE_ENV) ?? 'development';

  if (!ALLOWED_ENVIRONMENTS.includes(environment as AppEnvironment)) {
    throw new Error('NODE_ENV must be one of development, test, demo, or production.');
  }

  const authProvider = requiredString(rawConfiguration.AUTH_PROVIDER, 'AUTH_PROVIDER') as
    'local' | 'cognito';
  if (authProvider !== 'local' && authProvider !== 'cognito') {
    throw new Error('AUTH_PROVIDER must be local or cognito.');
  }

  const common = {
    NODE_ENV: environment as AppEnvironment,
    PORT: parsePort(rawConfiguration.PORT),
    DATABASE_URL: parseDatabaseUrl(rawConfiguration.DATABASE_URL),
    AUTH_PROVIDER: authProvider,
    SWAGGER_ENABLED: parseBoolean(
      rawConfiguration.SWAGGER_ENABLED,
      environment !== 'production',
      'SWAGGER_ENABLED',
    ),
    SWAGGER_PATH: optionalString(rawConfiguration.SWAGGER_PATH) ?? 'docs',
  };

  if (authProvider === 'local') {
    return {
      ...common,
      JWT_ACCESS_SECRET: requiredString(rawConfiguration.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET'),
      JWT_ID_SECRET: requiredString(rawConfiguration.JWT_ID_SECRET, 'JWT_ID_SECRET'),
      JWT_ISSUER: requiredString(rawConfiguration.JWT_ISSUER, 'JWT_ISSUER'),
      JWT_AUDIENCE: requiredString(rawConfiguration.JWT_AUDIENCE, 'JWT_AUDIENCE'),
      JWT_ACCESS_TTL_SECONDS: parsePositiveInteger(
        rawConfiguration.JWT_ACCESS_TTL_SECONDS ?? '900',
        'JWT_ACCESS_TTL_SECONDS',
      ),
      JWT_REFRESH_TTL_SECONDS: parsePositiveInteger(
        rawConfiguration.JWT_REFRESH_TTL_SECONDS ?? '2592000',
        'JWT_REFRESH_TTL_SECONDS',
      ),
    };
  }

  return {
    ...common,
    COGNITO_CLIENT_ID: requiredString(rawConfiguration.COGNITO_CLIENT_ID, 'COGNITO_CLIENT_ID'),
    COGNITO_USER_POOL_ID: requiredString(
      rawConfiguration.COGNITO_USER_POOL_ID,
      'COGNITO_USER_POOL_ID',
    ),
    COGNITO_CLIENT_SECRET: requiredString(
      rawConfiguration.COGNITO_CLIENT_SECRET,
      'COGNITO_CLIENT_SECRET',
    ),
    COGNITO_REGION: parseRegion(rawConfiguration.COGNITO_REGION),
  };
}
/** Reads a non-empty string without exposing the environment value. */
function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}
/** Validates a required textual environment variable. */
function requiredString(value: unknown, key: string): string {
  const normalized = optionalString(value);

  if (!normalized) throw new Error(`${key} is required.`);

  return normalized;
}

/** Parses the HTTP port and restricts it to the TCP port range. */
function parsePort(value: unknown): number {
  const normalized = requiredString(value, 'PORT');
  const port = Number(normalized);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  return port;
}

/** Validates a PostgreSQL connection URL without logging its value. */
function parseDatabaseUrl(value: unknown): string {
  const databaseUrl = requiredString(value, 'DATABASE_URL');

  try {
    const parsedUrl = new URL(databaseUrl);

    if (!['postgres:', 'postgresql:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
      throw new Error();
    }
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  return databaseUrl;
}

/** Validates the AWS region format used to construct Cognito endpoints. */
function parseRegion(value: unknown): string {
  const region = requiredString(value, 'COGNITO_REGION');

  if (!/^[a-z]{2}(?:-[a-z0-9]+)+-\d+$/.test(region)) {
    throw new Error('COGNITO_REGION must be a valid AWS region.');
  }

  return region;
}

function parsePositiveInteger(value: unknown, key: string): number {
  const parsed = Number(requiredString(value, key));
  if (!Number.isInteger(parsed) || parsed <= 0)
    throw new Error(`${key} must be a positive integer.`);
  return parsed;
}

function parseBoolean(value: unknown, defaultValue: boolean, key: string): boolean {
  if (value === undefined || value === null || value === '') return defaultValue;
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  throw new Error(`${key} must be true or false.`);
}
