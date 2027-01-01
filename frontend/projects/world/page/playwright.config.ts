import { defineConfig, devices } from '@playwright/test';

// The world's own page, drawn by this computer's graphics chip. No test starts or calls a backend.
const port = Number(process.env['WORLD_PORT'] ?? 4371);

export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  retries: 0,
  workers: 2,
  reporter: 'list',
  outputDir: '../../../test-results/world',
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chromium',
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 960, height: 540 },
    launchOptions: {
      args: [
        '--enable-unsafe-webgpu',
        '--use-angle=metal',
        '--ignore-gpu-blocklist',
        '--enable-gpu',
      ],
    },
  },
  webServer: {
    command: `node serve.mjs ${port}`,
    url: `http://127.0.0.1:${port}/index.html`,
    reuseExistingServer: false,
  },
});
