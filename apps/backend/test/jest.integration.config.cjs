const base = require('./jest.base.config.cjs');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  displayName: 'integration',
  roots: ['<rootDir>/src'],
  testMatch: ['<rootDir>/src/**/*.integration.spec.ts'],
};
