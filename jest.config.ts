import type { Config } from 'jest'

const config: Config = {
  testEnvironment: 'node',
  transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: { module: 'commonjs' } }] },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  testMatch: ['**/__tests__/**/*.test.ts'],
  collectCoverageFrom: [
    'lib/**/*.ts',
    'repositories/**/*.ts',
    '!lib/session.ts',
    '!**/*.d.ts',
  ],
  coverageThreshold: { global: { statements: 80, branches: 70, functions: 80, lines: 80 } },
}

export default config
