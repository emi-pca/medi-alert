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
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: ['@/features/**', '@/application/**', '@/design-system/**', '@/features', '@/application', '@/design-system'],
      }],
    },
  },
  {
    files: ['src/features/*/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: ['@/core/http', '@/core/http/**', '@/core/session', '@/core/session/**'],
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
