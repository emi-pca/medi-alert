const path = require('node:path');

const backendRoot = path.resolve(__dirname, '..');

/** @type {import('jest').Config} */
module.exports = {
  rootDir: backendRoot,
  testEnvironment: 'node',
  moduleFileExtensions: ['js', 'json', 'ts'],
  transform: {
    '^.+\\.(t|j)s$': [
      'ts-jest',
      {
        tsconfig: path.join(backendRoot, 'tsconfig.json'),
      },
    ],
  },
  moduleNameMapper: {
    '^@foundation/(.*)$': '<rootDir>/src/foundation/$1',
    '^@integrations/(.*)$': '<rootDir>/src/integrations/$1',
    '^@modules/(.*)$': '<rootDir>/src/modules/$1',
  },
  clearMocks: true,
  restoreMocks: true,
};
