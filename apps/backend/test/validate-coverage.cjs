const fs = require('node:fs');
const path = require('node:path');

const backendRoot = path.resolve(__dirname, '..');
const coveragePath = path.join(backendRoot, 'coverage', 'coverage-final.json');
const globalThreshold = 80;
const criticalThreshold = 90;
const criticalAreas = [
  { name: 'Authentication integrations', prefix: 'src/integrations/auth/' },
  { name: 'Authentication module', prefix: 'src/modules/authentication/' },
  { name: 'Users and authorization module', prefix: 'src/modules/users/' },
];

function readCoverage() {
  if (!fs.existsSync(coveragePath)) {
    throw new Error(
      `Coverage report not found at ${coveragePath}. Run "npm run test:coverage" first.`,
    );
  }

  return JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
}

function statementCoverage(entries) {
  const statements = entries.flatMap((entry) => Object.values(entry.s ?? {}));
  const covered = statements.filter((count) => count > 0).length;

  return {
    covered,
    total: statements.length,
    percentage: statements.length === 0 ? 100 : (covered / statements.length) * 100,
  };
}

function formatMetric(metric) {
  return `${metric.percentage.toFixed(2)}% (${metric.covered}/${metric.total})`;
}

function main() {
  const report = readCoverage();
  const entries = Object.entries(report).map(([file, data]) => ({
    file: path.relative(backendRoot, file),
    ...data,
  }));
  const global = statementCoverage(entries);
  const failures = [];

  console.log(`Global statements: ${formatMetric(global)}; required >= ${globalThreshold}%`);
  if (global.percentage < globalThreshold) {
    failures.push(`global coverage is below ${globalThreshold}%`);
  }

  for (const area of criticalAreas) {
    const metric = statementCoverage(entries.filter((entry) => entry.file.startsWith(area.prefix)));

    console.log(`${area.name}: ${formatMetric(metric)}; required >= ${criticalThreshold}%`);
    if (metric.percentage < criticalThreshold) {
      failures.push(`${area.name} coverage is below ${criticalThreshold}%`);
    }
  }

  if (failures.length > 0) {
    console.error(`Coverage validation failed: ${failures.join('; ')}.`);
    process.exitCode = 1;
  } else {
    console.log('Coverage validation passed.');
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
