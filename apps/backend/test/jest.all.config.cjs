const base = require('./jest.base.config.cjs');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  displayName: 'backend',
  roots: ['<rootDir>/src', '<rootDir>/test/support', '<rootDir>/test/e2e'],
  testMatch: ['<rootDir>/**/*.spec.ts', '<rootDir>/**/*.e2e-spec.ts'],
  collectCoverageFrom: ['src/**/*.{ts,js}'],
  coverageDirectory: '<rootDir>/coverage',
};
