/**
 * Coverage configuration for mobile logic: features and application
 * composition (`npm run test:logic:coverage`). It runs the same suites as
 * jest.config.js and only changes what coverage measures.
 *
 * The thresholds are floors taken from the coverage measured when this file
 * was added (MAF-12), so the current state passes and coverage cannot drop.
 * Raise them as tests are added. Target for S4 (MAF-51): 85% on every metric.
 */
const baseConfig = require('./jest.config');

module.exports = {
  ...baseConfig,
  collectCoverageFrom: [
    'src/features/**/*.{ts,tsx}',
    'src/application/**/*.{ts,tsx}',
  ],
  coverageThreshold: {
    global: { statements: 40, branches: 43, functions: 37, lines: 38 },
  },
};
