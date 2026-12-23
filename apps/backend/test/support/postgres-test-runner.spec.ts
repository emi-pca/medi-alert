import {
  acquireRunnerLock,
  childEnvironment,
  isRunnerDatabase,
  migrationHistoryMatches,
  resolveRunnerConfiguration,
  releaseRunnerLock,
  removeStateIfMatches,
  stateMatchesTarget,
  withCleanup,
} from './postgres-test-runner';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const validEnvironment = {
  NODE_ENV: 'test',
  INTEGRATION_DATABASE_URL: 'postgresql://user:pass@127.0.0.1:55432/medi_alert_test',
  INTEGRATION_DATABASE_CONFIRMATION: 'YES',
  DEMO_PATIENT_PASSWORD: 'synthetic-patient-password',
  DEMO_PARAMEDIC_PASSWORD: 'synthetic-paramedic-password',
};

describe('isolated PostgreSQL runner', () => {
  it('resolves only the confirmed loopback test database', () => {
    expect(resolveRunnerConfiguration(validEnvironment)).toMatchObject({
      databaseName: 'medi_alert_test',
      port: '55432',
    });
  });

  it.each([
    ['wrong environment', { NODE_ENV: 'development' }],
    ['remote host', { INTEGRATION_DATABASE_URL: 'postgresql://user@db.example/medi_alert_test' }],
    [
      'wrong database',
      { INTEGRATION_DATABASE_URL: 'postgresql://user@127.0.0.1/medi_alert_local' },
    ],
    ['missing confirmation', { INTEGRATION_DATABASE_CONFIRMATION: undefined }],
    ['missing patient password', { DEMO_PATIENT_PASSWORD: undefined }],
    [
      'connection parameters',
      { INTEGRATION_DATABASE_URL: `${validEnvironment.INTEGRATION_DATABASE_URL}?host=db.example` },
    ],
  ])('rejects %s before opening a connection', (_description, override) => {
    expect(() => resolveRunnerConfiguration({ ...validEnvironment, ...override })).toThrow();
  });

  it('sets the safe environment for migrations, seeds, and test suites', () => {
    const configuration = resolveRunnerConfiguration(validEnvironment);
    expect(childEnvironment(configuration)).toMatchObject({
      NODE_ENV: 'test',
      DATABASE_URL: configuration.databaseUrl,
      INTEGRATION_DATABASE_CONFIRMATION: 'YES',
      AUTH_PROVIDER: 'local',
      DEMO_SEED_CONFIRMATION: 'YES',
    });
  });

  it('never replaces the effective integration URL with DATABASE_URL', () => {
    const configuration = resolveRunnerConfiguration({
      ...validEnvironment,
      DATABASE_URL: 'postgresql://other@127.0.0.1:5432/medi_alert',
    });

    expect(configuration.databaseUrl).toBe(validEnvironment.INTEGRATION_DATABASE_URL);
    expect(childEnvironment(configuration).DATABASE_URL).toBe(
      validEnvironment.INTEGRATION_DATABASE_URL,
    );
  });

  it('recognizes only the runner ownership marker', () => {
    expect(isRunnerDatabase('medi-alert-postgres-test-runner-v1')).toBe(true);
    expect(isRunnerDatabase(null)).toBe(false);
    expect(isRunnerDatabase('other')).toBe(false);
  });

  it('requires matching ownership state before a database can be reused or removed', () => {
    const target = { databaseName: 'medi_alert_test', hostname: '127.0.0.1', port: '55432' };
    const ownedState = { ...target, createdByRunner: true };

    expect(stateMatchesTarget(ownedState, target)).toBe(true);
    expect(stateMatchesTarget({ ...ownedState, port: '5432' }, target)).toBe(false);
    expect(stateMatchesTarget({ ...ownedState, createdByRunner: false }, target)).toBe(false);
  });

  it('compares the versioned migration names with applied history', () => {
    expect(migrationHistoryMatches(['001', '002'], ['001', '002'])).toBe(true);
    expect(migrationHistoryMatches(['001', '002'], ['001'])).toBe(false);
    expect(migrationHistoryMatches(['001', '002'], ['001', '003'])).toBe(false);
  });

  it('rejects a stale lock and preserves it for manual recovery', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'medi-alert-lock-test-'));
    const lockPath = path.join(directory, 'runner.lock');
    await fs.writeFile(lockPath, '999999999:stale\n');

    await expect(acquireRunnerLock(lockPath)).rejects.toThrow('Automatic recovery is disabled');
    await expect(fs.stat(lockPath)).resolves.toBeDefined();
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('rejects concurrent stale-lock recovery attempts without removing the lock', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'medi-alert-lock-test-'));
    const lockPath = path.join(directory, 'runner.lock');
    await fs.writeFile(lockPath, '999999999:stale\n');

    const results = await Promise.allSettled([
      acquireRunnerLock(lockPath),
      acquireRunnerLock(lockPath),
    ]);

    expect(results.every((result) => result.status === 'rejected')).toBe(true);
    await expect(fs.stat(lockPath)).resolves.toBeDefined();
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('rejects a lock owned by a live process', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'medi-alert-lock-test-'));
    const lockPath = path.join(directory, 'runner.lock');
    await fs.writeFile(lockPath, `${process.pid}:live\n`);

    await expect(acquireRunnerLock(lockPath)).rejects.toThrow('already using');
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('allows only the lock owner token to release a lock', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'medi-alert-lock-test-'));
    const lockPath = path.join(directory, 'runner.lock');
    const lock = await acquireRunnerLock(lockPath);

    await releaseRunnerLock(lockPath, 'not-the-owner');
    await expect(fs.stat(lockPath)).resolves.toBeDefined();
    await lock.release();
    await expect(fs.stat(lockPath)).rejects.toMatchObject({ code: 'ENOENT' });
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('preserves ownership state belonging to another target', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'medi-alert-state-test-'));
    const statePath = path.join(directory, 'runner-state.json');
    const foreignState = {
      databaseName: 'other_database',
      hostname: '127.0.0.1',
      port: '55433',
      createdByRunner: true,
    };
    await fs.writeFile(statePath, JSON.stringify(foreignState));

    await removeStateIfMatches(
      { databaseName: 'medi_alert_test', hostname: '127.0.0.1', port: '55432' },
      statePath,
    );

    await expect(fs.readFile(statePath, 'utf8')).resolves.toBe(JSON.stringify(foreignState));
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('preserves the primary failure when cleanup also fails', async () => {
    const errorLog = jest.spyOn(console, 'error').mockImplementation();
    const primaryError = new Error('migration failed');
    try {
      await expect(
        withCleanup(
          () => Promise.reject(primaryError),
          () => Promise.reject(new Error('cleanup failed')),
        ),
      ).rejects.toBe(primaryError);
      expect(errorLog).toHaveBeenCalledWith(expect.stringContaining('cleanup failed'));
    } finally {
      errorLog.mockRestore();
    }
  });
});
