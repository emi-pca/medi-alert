import * as path from 'node:path';

type CoverageValidator = {
  analyzeCoverage: (report: Record<string, unknown>) => unknown;
  parseCoverage: (content: string, source?: string) => unknown;
  validateCoverage: (report: Record<string, unknown>) => unknown;
};

// The validator is intentionally CommonJS because it is also an executable CLI.
const { analyzeCoverage, parseCoverage, validateCoverage } = jest.requireActual<CoverageValidator>(
  '../validate-coverage.cjs',
);

const backendRoot = path.resolve(__dirname, '..', '..');

function entry(
  relativePath: string,
  statements: Record<string, number>,
): [string, { s: Record<string, number> }] {
  return [path.join(backendRoot, relativePath), { s: statements }];
}

function validReport(): Record<string, unknown> {
  return Object.fromEntries([
    entry('src/integrations/auth/auth.ts', { 0: 0 }),
    entry('src/modules/authentication/authentication.ts', { 0: 0 }),
    entry('src/modules/users/users.ts', { 0: 0 }),
  ]);
}

describe('coverage validator', () => {
  it('rejects an empty report instead of treating it as full coverage', () => {
    expect(() => analyzeCoverage({})).toThrow('empty');
  });

  it('rejects invalid JSON reports', () => {
    expect(() => parseCoverage('{', 'synthetic-report')).toThrow('not valid JSON');
  });

  it('rejects invalid statement data', () => {
    const report = Object.fromEntries([entry('src/app.ts', {})]);

    expect(() => analyzeCoverage(report)).toThrow('no valid statement counts');
  });

  it('rejects a report missing a critical area', () => {
    const report = Object.fromEntries([entry('src/integrations/auth/auth.ts', { 0: 1 })]);

    expect(() => analyzeCoverage(report)).toThrow('Authentication module');
  });

  it('reports threshold failures independently after validating the report shape', () => {
    expect(() => validateCoverage(validReport())).toThrow(
      'global coverage is below 80%; Authentication integrations coverage is below 90%',
    );
  });
});
