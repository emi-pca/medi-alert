import { URL } from 'node:url';

/** Environments that may target explicitly disposable local databases. */
export const RESETTABLE_ENVIRONMENTS = new Set(['development', 'test']);

/** Database names allowed by the local reset command. */
export const DISPOSABLE_DATABASE_NAMES = new Set(['medi_alert_local', 'medi_alert_test']);

export const RESET_CONFIRMATION = 'YES';

export type ResetGuardInput = {
  environment: string | undefined;
  databaseUrl: string | undefined;
  confirmation: string | undefined;
};

export type ResetTarget = {
  databaseName: string;
  hostname: string;
  port: string;
};

export type DisposableDatabaseInput = {
  environment: string | undefined;
  databaseUrl: string | undefined;
  confirmation: string | undefined;
  confirmationName: string;
};

/**
 * Validates every independent safety boundary before a database reset.
 * Environment and hostname checks are intentionally insufficient on their own;
 * the database name and explicit confirmation are also required.
 */
export function validateResetTarget(input: ResetGuardInput): ResetTarget {
  return validateDisposableDatabaseTarget({
    ...input,
    confirmationName: 'RESET_CONFIRMATION',
  });
}

/** Validates a local disposable database for a destructive or demo operation. */
export function validateDisposableDatabaseTarget(input: DisposableDatabaseInput): ResetTarget {
  const environment = input.environment?.trim();

  if (!environment || !RESETTABLE_ENVIRONMENTS.has(environment)) {
    throw new Error('Database reset is allowed only in development or test environments.');
  }

  if (input.confirmation !== RESET_CONFIRMATION) {
    throw new Error(
      `Database operation requires explicit confirmation: ${input.confirmationName}=YES.`,
    );
  }

  if (!input.databaseUrl) {
    throw new Error('DATABASE_URL is required before validating a reset target.');
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(input.databaseUrl);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL.');
  }

  if (!['postgres:', 'postgresql:'].includes(parsedUrl.protocol)) {
    throw new Error('Database reset requires a PostgreSQL DATABASE_URL.');
  }

  if (!['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname)) {
    throw new Error('Database reset requires a loopback PostgreSQL host.');
  }

  const databaseName = decodeURIComponent(parsedUrl.pathname.replace(/^\//, ''));

  if (!DISPOSABLE_DATABASE_NAMES.has(databaseName)) {
    throw new Error(`Database ${databaseName || '<empty>'} is not allowlisted as disposable.`);
  }

  return {
    databaseName,
    hostname: parsedUrl.hostname,
    port: parsedUrl.port || '5432',
  };
}
