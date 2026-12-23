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

  return parseCoverage(fs.readFileSync(coveragePath, 'utf8'), coveragePath);
}

function parseCoverage(content, source = 'coverage report') {
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(
      `Coverage report at ${source} is not valid JSON: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

function statementCoverage(entries, areaName) {
  if (entries.length === 0) {
    throw new Error(`Coverage report has no files for ${areaName}.`);
  }

  const statements = entries.flatMap((entry) => {
    if (!entry.s || typeof entry.s !== 'object' || Array.isArray(entry.s)) {
      throw new Error(`Coverage data for ${entry.file} has no valid statement map.`);
    }

    return Object.values(entry.s);
  });

  if (statements.length === 0 || statements.some((count) => !Number.isFinite(count) || count < 0)) {
    throw new Error(`Coverage data for ${areaName} has no valid statement counts.`);
  }

  const covered = statements.filter((count) => count > 0).length;

  return {
    covered,
    total: statements.length,
    percentage: (covered / statements.length) * 100,
  };
}

function analyzeCoverage(report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    throw new Error('Coverage report must be a non-empty object.');
  }

  const entries = Object.entries(report).map(([file, data]) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(`Coverage data for ${file} is invalid.`);
    }

    return {
      file: path.relative(backendRoot, file),
      ...data,
    };
  });

  if (entries.length === 0) {
    throw new Error('Coverage report is empty.');
  }

  const global = statementCoverage(entries, 'the global report');
  const critical = criticalAreas.map((area) => ({
    ...area,
    metric: statementCoverage(
      entries.filter((entry) => entry.file.startsWith(area.prefix)),
      area.name,
    ),
  }));

  return { global, critical };
}

function formatMetric(metric) {
  return `${metric.percentage.toFixed(2)}% (${metric.covered}/${metric.total})`;
}

function validateCoverage(report) {
  const result = analyzeCoverage(report);
  const failures = [];

  if (result.global.percentage < globalThreshold) {
    failures.push(`global coverage is below ${globalThreshold}%`);
  }

  for (const area of result.critical) {
    if (area.metric.percentage < criticalThreshold) {
      failures.push(`${area.name} coverage is below ${criticalThreshold}%`);
    }
  }

  if (failures.length > 0) {
    throw new Error(`Coverage validation failed: ${failures.join('; ')}.`);
  }

  return result;
}

function main() {
  const result = validateCoverage(readCoverage());

  console.log(`Global statements: ${formatMetric(result.global)}; required >= ${globalThreshold}%`);
  for (const area of result.critical) {
    console.log(`${area.name}: ${formatMetric(area.metric)}; required >= ${criticalThreshold}%`);
  }
  console.log('Coverage validation passed.');
}

module.exports = {
  analyzeCoverage,
  parseCoverage,
  validateCoverage,
};

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
