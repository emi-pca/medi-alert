const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*'],
  },
  {
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          'react', 'react-native', 'expo', 'expo-*',
          '@/design-system/**', '@/application/**', '@/features/*/data/**',
        ],
      }],
    },
  },
  {
    files: ['src/features/*/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: ['../data/**', '../../data/**', '@/features/*/data/**'],
      }],
    },
  },
  {
    files: ['src/design-system/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: ['@/features/**', '@/application/**', '../../features/**', '../../application/**'],
      }],
    },
  },
]);
