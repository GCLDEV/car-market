const fs = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const testingLibrary = require('eslint-plugin-testing-library');
const jest = require('eslint-plugin-jest');

const FEATURES_DIR = path.join(__dirname, 'src', 'features');
const featureNames = fs
  .readdirSync(FEATURES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const appLayers = ['app', 'containers', 'features'];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      'android/**',
      'ios/**',
      '.expo/**',
      'dist/**',
      'coverage/**',
      'node_modules/**',
      'eslint.config.js',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'testing-library': testingLibrary,
      jest,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'testing-library/no-debugging-utils': 'error',
      'testing-library/no-node-access': 'off',
      // Regras novas do React Compiler: o codebase usa padrões válidos
      // (worklets do Reanimated, sync de props em efeitos, componentes locais).
      'react-hooks/immutability': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/static-components': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'jest/no-focused-tests': 'error',
      'jest/no-disabled-tests': 'warn',
      'jest/no-identical-title': 'error',
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'test-utils/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...jest.environments.globals.globals,
      },
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: appLayers.map((layer) => ({
            group: [`@/${layer}/*`, `../../${layer}/*`],
            message: `FSD: shared não pode importar de ${layer}. Mova para shared ou inverta a dependência.`,
          })),
        },
      ],
    },
  },
  ...featureNames.map((name) => ({
    files: [`src/features/${name}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            {
              group: ['@/features/*'],
              message:
                'FSD: uma feature não deve importar de outra feature. Extraia para shared ou componha em containers/app.',
            },
          ],
        },
      ],
    },
  })),
  {
    files: [
      '**/*.test.{ts,tsx}',
      'src/**/__tests__/**/*.{ts,tsx}',
      'test-utils/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
]);
