/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  resolver: 'react-native-reanimated/jest/resolver.js',
  setupFilesAfterEnv: ['<rootDir>/test-utils/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@test-utils/(.*)$': '<rootDir>/test-utils/$1',
    '^axios$': '<rootDir>/node_modules/axios/dist/node/axios.cjs',
    '^msw$': '<rootDir>/node_modules/msw/lib/core/index.js',
    '^msw/node$': '<rootDir>/node_modules/msw/lib/node/index.js',
    '^tailwind\\.config$': '<rootDir>/tailwind.config.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
  },
  testMatch: [
    '<rootDir>/src/**/*.test.[jt]s?(x)',
    '<rootDir>/test-utils/**/*.test.[jt]s?(x)',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/android/',
    '/ios/',
    '/.expo/',
    '/.maestro/',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/app/**',
    '!src/**/*.d.ts',
    '!src/shared/components/ui/**',
    '!src/**/index.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      statements: 65,
      branches: 55,
      functions: 60,
      lines: 65,
    },
    './src/shared/utils/': {
      statements: 85,
      branches: 70,
      functions: 80,
      lines: 85,
    },
    './src/features/auth/schemas/': {
      statements: 90,
      branches: 85,
      functions: 90,
      lines: 90,
    },
    './src/features/**/stores/**': {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80,
    },
  },
  clearMocks: true,
  restoreMocks: false,
  testTimeout: 15000,
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|standard-navigation|@gluestack-ui|@legendapp|@react-aria|react-aria|react-stately|@radix-ui|nativewind|react-native-css-interop|msw|rettime|until-async|@mswjs|@open-draft|headers-polyfill|outvariant|is-node-process|strict-event-emitter|tough-cookie|socket.io-client|engine.io-client|zustand))',
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
};
