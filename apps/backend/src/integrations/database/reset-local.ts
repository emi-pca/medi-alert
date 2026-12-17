import { spawn } from 'node:child_process';
import path from 'node:path';
import { loadDatabaseEnvironment } from './database-environment';
import { validateResetTarget } from './reset-guard';

/**
 * Runs the destructive Prisma reset command only after the local safety guard
 * validates the effective environment, URL, database name, and confirmation.
 */
async function main(): Promise<void> {
  const { environment, databaseUrl } = loadDatabaseEnvironment();
  const target = validateResetTarget({
    environment,
    databaseUrl,
    confirmation: process.env.RESET_CONFIRMATION,
  });
  const configPath = path.resolve(__dirname, 'prisma.config.ts');

  console.warn(`Resetting disposable database ${target.databaseName}.`);

  await new Promise<void>((resolve, reject) => {
    const child = spawn(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      ['prisma', 'migrate', 'reset', '--force', '--config', configPath],
      { stdio: 'inherit' },
    );

    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Prisma reset exited with code ${code ?? 'unknown'}.`));
    });
  });
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
