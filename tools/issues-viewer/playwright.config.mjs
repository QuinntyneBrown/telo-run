import { defineConfig, devices } from '@playwright/test';

// No webServer: the specs route the page itself and mock every API call.
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.mjs',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
});
