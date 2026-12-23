import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import type { FileHandle } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Client } from 'pg';
import { validateDisposableDatabaseTarget } from '../../src/integrations/database/reset-guard';

const backendRoot = path.resolve(__dirname, '../..');
const lockPath = path.join(os.tmpdir(), 'medi-alert-postgres-test.lock');
const statePath = path.join(os.tmpdir(), 'medi-alert-postgres-test-state.json');
const databaseMarker = 'medi-alert-postgres-test-runner-v1';
const databaseName = 'medi_alert_test';

export type RunnerConfiguration = {
  databaseUrl: string;
  adminDatabaseUrl: string;
  databaseName: string;
  hostname: string;
  port: string;
  patientPassword: string;
  paramedicPassword: string;
};

type RunnerState = {
  databaseName: string;
  hostname: string;
  port: string;
  createdByRunner: boolean;
};

type DatabaseRecord = {
  exists: boolean;
  comment: string | null;
};

type LockHandle = {
  release: () => Promise<void>;
};

type MigrationRow = { migration_name: string };

function requiredEnvironment(environment: NodeJS.ProcessEnv, key: string): string {
  const value = environment[key]?.trim();
  if (!value) throw new Error(`${key} is required for the isolated PostgreSQL runner.`);
  return value;
}

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function adminUrl(databaseUrl: string): string {
  const parsed = new URL(databaseUrl);
  parsed.pathname = '/postgres';
  parsed.search = '';
  parsed.hash = '';
  return parsed.toString();
}

function validateConnectionOverrides(databaseUrl: string): void {
  const parsed = new URL(databaseUrl);
  if (parsed.search || parsed.hash) {
    throw new Error('The isolated PostgreSQL URL must not contain query parameters or fragments.');
  }
}

function quoteIdentifier(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

/** Resolves and validates every value before opening a PostgreSQL connection. */
export function resolveRunnerConfiguration(
  environment: NodeJS.ProcessEnv = process.env,
): RunnerConfiguration {
  if (environment.NODE_ENV !== 'test') {
    throw new Error('The isolated PostgreSQL runner requires NODE_ENV=test.');
  }

  const databaseUrl = requiredEnvironment(environment, 'INTEGRATION_DATABASE_URL');
  validateConnectionOverrides(databaseUrl);
  const target = validateDisposableDatabaseTarget({
    environment: environment.NODE_ENV,
    databaseUrl,
    confirmation: environment.INTEGRATION_DATABASE_CONFIRMATION,
    confirmationName: 'INTEGRATION_DATABASE_CONFIRMATION',
  });

  if (target.databaseName !== databaseName) {
    throw new Error(`The isolated runner requires database ${databaseName}.`);
  }

  return {
    databaseUrl,
    adminDatabaseUrl: adminUrl(databaseUrl),
    databaseName: target.databaseName,
    hostname: target.hostname,
    port: target.port,
    patientPassword: requiredEnvironment(environment, 'DEMO_PATIENT_PASSWORD'),
    paramedicPassword: requiredEnvironment(environment, 'DEMO_PARAMEDIC_PASSWORD'),
  };
}

export function childEnvironment(
  configuration: RunnerConfiguration,
  baseEnvironment: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  return {
    ...baseEnvironment,
    NODE_ENV: 'test',
    DATABASE_URL: configuration.databaseUrl,
    INTEGRATION_DATABASE_URL: configuration.databaseUrl,
    INTEGRATION_DATABASE_CONFIRMATION: 'YES',
    AUTH_PROVIDER: 'local',
    DEMO_SEED_CONFIRMATION: 'YES',
    DEMO_PATIENT_PASSWORD: configuration.patientPassword,
    DEMO_PARAMEDIC_PASSWORD: configuration.paramedicPassword,
  };
}

export function isRunnerDatabase(comment: string | null): boolean {
  return comment === databaseMarker;
}

export function stateMatchesTarget(
  state: RunnerState,
  configuration: Pick<RunnerConfiguration, 'databaseName' | 'hostname' | 'port'>,
): boolean {
  return (
    state.createdByRunner &&
    state.databaseName === configuration.databaseName &&
    state.hostname === configuration.hostname &&
    state.port === configuration.port
  );
}

/** Runs cleanup while preserving a failure from the primary operation. */
export async function withCleanup<T>(
  work: () => Promise<T>,
  cleanup: () => Promise<void>,
): Promise<T> {
  let primaryFailure: unknown;
  let primaryFailed = false;
  let cleanupFailure: unknown;
  let result!: T;

  try {
    result = await work();
  } catch (error) {
    primaryFailed = true;
    primaryFailure = error;
  } finally {
    try {
      await cleanup();
    } catch (failure) {
      if (primaryFailed) {
        console.error(
          `Isolated PostgreSQL cleanup failed after the primary failure: ${
            failure instanceof Error ? failure.message : String(failure)
          }`,
        );
      } else {
        cleanupFailure = failure;
      }
    }
  }

  if (primaryFailed) throw primaryFailure;
  if (cleanupFailure !== undefined) throw asError(cleanupFailure);
  return result;
}

function processIsAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'ESRCH';
  }
}

async function staleLock(lockFilePath: string): Promise<boolean> {
  try {
    const owner = Number((await fs.readFile(lockFilePath, 'utf8')).trim().split(':')[0]);
    return Number.isInteger(owner) && owner > 0 && !processIsAlive(owner);
  } catch {
    return false;
  }
}

export const runnerLockPath = lockPath;

export async function releaseRunnerLock(lockFilePath: string, ownerToken: string): Promise<void> {
  let currentToken: string;
  try {
    currentToken = (await fs.readFile(lockFilePath, 'utf8')).trim().split(':')[1] ?? '';
  } catch {
    return;
  }
  if (currentToken !== ownerToken) return;
  await fs.rm(lockFilePath, { force: true });
}

export async function acquireRunnerLock(lockFilePath = lockPath): Promise<LockHandle> {
  let handle: FileHandle;
  const ownerToken = randomUUID();
  try {
    handle = await fs.open(lockFilePath, 'wx');
    await handle.writeFile(`${process.pid}:${ownerToken}\n`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST' && (await staleLock(lockFilePath))) {
      throw new Error(
        'A stale isolated PostgreSQL lock was found. Automatic recovery is disabled; verify the ' +
          'recorded PID is stopped, then remove the lock file manually before retrying.',
      );
    }
    throw new Error(`Another isolated PostgreSQL operation is already using ${databaseName}.`);
  }

  return {
    release: async () => {
      await handle.close();
      await releaseRunnerLock(lockFilePath, ownerToken);
    },
  };
}

async function connect(url: string): Promise<Client> {
  const client = new Client({ connectionString: url });
  await client.connect();
  return client;
}

async function inspectDatabase(client: Client, name: string): Promise<DatabaseRecord> {
  const result = await client.query<{ comment: string | null }>(
    `SELECT shobj_description(oid, 'pg_database') AS comment
       FROM pg_database
      WHERE datname = $1`,
    [name],
  );
  return { exists: result.rowCount === 1, comment: result.rows[0]?.comment ?? null };
}

async function createDatabase(client: Client, name: string): Promise<void> {
  await client.query(`CREATE DATABASE ${quoteIdentifier(name)}`);
  await client.query(
    `COMMENT ON DATABASE ${quoteIdentifier(name)} IS ${quoteLiteral(databaseMarker)}`,
  );
}

async function ensureDatabase(configuration: RunnerConfiguration): Promise<boolean> {
  const existingState = await readStateOptional();
  if (existingState) {
    if (!stateMatchesTarget(existingState, configuration)) {
      throw new Error('Database ownership state does not identify the effective target.');
    }
  }
  const client = await connect(configuration.adminDatabaseUrl);
  try {
    const record = await inspectDatabase(client, configuration.databaseName);
    if (record.exists) {
      if (!isRunnerDatabase(record.comment)) {
        throw new Error(
          `Database ${configuration.databaseName} already exists without isolated-runner ` +
            'ownership.',
        );
      }
      const state = existingState ?? (await readState());
      if (!stateMatchesTarget(state, configuration)) {
        throw new Error('Database marker and ownership state do not identify the same target.');
      }
      return false;
    }

    if (existingState) {
      throw new Error(
        'Ownership state exists while the target database is absent; refusing to create a new ' +
          'resource until the state is reconciled manually.',
      );
    }
    await createDatabase(client, configuration.databaseName);
    return true;
  } finally {
    await client.end();
  }
}

export function migrationHistoryMatches(expected: string[], applied: string[]): boolean {
  return (
    expected.length === applied.length && expected.every((name, index) => name === applied[index])
  );
}

async function migrationNames(): Promise<string[]> {
  const entries = await fs.readdir(
    path.join(backendRoot, 'src/integrations/database/prisma/migrations'),
    {
      withFileTypes: true,
    },
  );
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

async function assertMigrationHistory(configuration: RunnerConfiguration): Promise<void> {
  const expected = await migrationNames();
  const client = await connect(configuration.databaseUrl);
  try {
    const result = await client.query<MigrationRow>(
      'SELECT migration_name FROM "_prisma_migrations" ' +
        'WHERE finished_at IS NOT NULL ORDER BY migration_name',
    );
    const applied = result.rows.map((row) => row.migration_name);
    if (!migrationHistoryMatches(expected, applied)) {
      throw new Error(
        'Applied migration history does not match the versioned migration directories.',
      );
    }
  } finally {
    await client.end();
  }
}

async function dropDatabase(configuration: RunnerConfiguration, state: RunnerState): Promise<void> {
  if (!stateMatchesTarget(state, configuration)) {
    throw new Error('Database ownership state does not match the effective target.');
  }
  const client = await connect(configuration.adminDatabaseUrl);
  try {
    const record = await inspectDatabase(client, configuration.databaseName);
    if (!record.exists) return;
    if (!isRunnerDatabase(record.comment)) {
      throw new Error(`Refusing to remove an unowned database ${configuration.databaseName}.`);
    }
    await client.query(
      'SELECT pg_terminate_backend(pid) FROM pg_stat_activity ' +
        'WHERE datname = $1 AND pid <> pg_backend_pid()',
      [configuration.databaseName],
    );
    await client.query(`DROP DATABASE ${quoteIdentifier(configuration.databaseName)}`);
  } finally {
    await client.end();
  }
}

async function saveState(configuration: RunnerConfiguration): Promise<void> {
  const state: RunnerState = {
    databaseName: configuration.databaseName,
    hostname: configuration.hostname,
    port: configuration.port,
    createdByRunner: true,
  };
  await fs.writeFile(statePath, JSON.stringify(state), { encoding: 'utf8', mode: 0o600 });
}

async function readState(stateFilePath = statePath): Promise<RunnerState> {
  try {
    return JSON.parse(await fs.readFile(stateFilePath, 'utf8')) as RunnerState;
  } catch {
    throw new Error('No isolated PostgreSQL database owned by this runner was found.');
  }
}

export async function removeStateIfMatches(
  configuration: Pick<RunnerConfiguration, 'databaseName' | 'hostname' | 'port'>,
  stateFilePath = statePath,
): Promise<void> {
  const state = await readStateOptional(stateFilePath);
  if (state && stateMatchesTarget(state, configuration)) {
    await fs.rm(stateFilePath, { force: true });
  }
}

async function runCommand(
  command: string,
  args: string[],
  environment: NodeJS.ProcessEnv,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: backendRoot,
      env: environment,
      stdio: 'inherit',
    });

    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${command} ${args.join(' ')} exited with code ${code ?? 'unknown'}.`));
    });
  });
}

async function prepareDatabase(configuration: RunnerConfiguration): Promise<boolean> {
  const created = await ensureDatabase(configuration);
  const expectedState = stateForConfiguration(configuration);
  try {
    const existingState = await readStateOptional();
    if (existingState) {
      if (!stateMatchesTarget(existingState, configuration)) {
        throw new Error('Database ownership state does not match the effective target.');
      }
    } else if (created) {
      await saveState(configuration);
    } else {
      throw new Error('Runner ownership state is missing for the existing database.');
    }
    const environment = childEnvironment(configuration);
    await runCommand('npm', ['run', 'prisma:migrate:deploy'], environment);
    await assertMigrationHistory(configuration);
    await runCommand('npm', ['run', 'prisma:seed:demo'], environment);
    return created;
  } catch (error) {
    if (created) {
      await withCleanup(
        () => Promise.reject(asError(error)),
        async () => {
          await dropDatabase(configuration, expectedState);
          await removeStateIfMatches(configuration);
        },
      );
    }
    throw error;
  }
}

function stateForConfiguration(configuration: RunnerConfiguration): RunnerState {
  return {
    databaseName: configuration.databaseName,
    hostname: configuration.hostname,
    port: configuration.port,
    createdByRunner: true,
  };
}

async function readStateOptional(stateFilePath = statePath): Promise<RunnerState | undefined> {
  try {
    await fs.access(stateFilePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  return readState(stateFilePath);
}

export async function prepare(): Promise<void> {
  const lock = await acquireRunnerLock();
  try {
    const configuration = resolveRunnerConfiguration();
    await prepareDatabase(configuration);
  } finally {
    await lock.release();
  }
}

export async function cleanup(): Promise<void> {
  const lock = await acquireRunnerLock();
  try {
    const configuration = resolveRunnerConfiguration();
    const state = await readState();
    if (!stateMatchesTarget(state, configuration)) {
      throw new Error('The isolated PostgreSQL state does not match the effective database URL.');
    }
    await dropDatabase(configuration, state);
    await removeStateIfMatches(configuration);
  } finally {
    await lock.release();
  }
}

async function runTests(script: 'test:integration' | 'test:coverage'): Promise<void> {
  const lock = await acquireRunnerLock();
  let created = false;
  try {
    const configuration = resolveRunnerConfiguration();
    created = await prepareDatabase(configuration);
    await withCleanup(
      async () => {
        await runCommand('npm', ['run', script], childEnvironment(configuration));
      },
      async () => {
        if (created) {
          const state = await readState();
          await dropDatabase(configuration, state);
          await removeStateIfMatches(configuration);
        }
      },
    );
  } finally {
    await lock.release();
  }
}

async function main(): Promise<void> {
  const command = process.argv[2];
  if (command === 'prepare') return prepare();
  if (command === 'cleanup') return cleanup();
  if (command === 'integration') return runTests('test:integration');
  if (command === 'coverage') return runTests('test:coverage');
  throw new Error('Usage: postgres-test-runner.ts <prepare|cleanup|integration|coverage>.');
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
