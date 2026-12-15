/**
 * Default Jest configuration for apps/mobile.
 *
 * `npm test` runs every suite under src/. Coverage measured with this file
 * (`npm run test:design-system:coverage`) is scoped to the Design System and
 * must stay at or above 95%. Feature and application logic is measured
 * separately by jest.logic.config.js.
 */
module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    // The React Native entry of lucide-react-native is an ES module that Jest
    // does not transform; tests use its CommonJS build.
    '^lucide-react-native$': '<rootDir>/../../node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  testMatch: [
    '<rootDir>/src/**/*.test.ts',
    '<rootDir>/src/**/*.test.tsx',
    '<rootDir>/src/**/*.test.js',
  ],
  collectCoverageFrom: [
    'src/design-system/components/**/*.{ts,tsx}',
    'src/design-system/layouts/**/*.{ts,tsx}',
    'src/design-system/typography/**/*.{ts,tsx}',
    'src/design-system/tokens.ts',
    'src/design-system/theme.ts',
  ],
  coverageThreshold: {
    global: { statements: 95, branches: 95, functions: 95, lines: 95 },
  },
};
