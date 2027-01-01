import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

// The port follows the folder, so two checkouts on one computer never test each other's app.
const folder = createHash('sha256')
  .update(import.meta.dirname)
  .digest()
  .readUInt16BE(0);
const port = Number(process.env['E2E_PORT'] ?? 20_000 + (folder % 10_000));

export default defineConfig({
  testDir: './e2e/specs',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  // More browsers than this at once stall each other's storage on disk, for up to 30 seconds.
  workers: 3,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 1194, height: 834 },
    locale: 'en-GB',
    timezoneId: 'UTC',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium' }],
  // The built app behind a static file server. No test starts or calls a backend.
  webServer: {
    command: `npx ng build run --configuration e2e && node tools/serve.mjs dist/e2e/browser ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
