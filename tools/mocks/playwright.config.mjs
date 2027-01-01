import { defineConfig, devices } from '@playwright/test';

// No webServer: a fixture serves docs/ on this computer, and every test fails on a request to anywhere else.
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.mjs',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
});
