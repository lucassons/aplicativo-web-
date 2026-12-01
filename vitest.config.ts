import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 20_000,
    // node:sqlite ainda emite ExperimentalWarning no Node 22; silencia só esse aviso.
    execArgv: ['--disable-warning=ExperimentalWarning'],
  },
});
