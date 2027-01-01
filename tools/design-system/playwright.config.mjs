import { defineConfig } from '@playwright/test';
import mocks from '../mocks/playwright.config.mjs';

// The same rules as the mocks' tests: docs/ is served on this computer, and a request to anywhere else fails the test.
export default defineConfig({ ...mocks, testDir: './tests', outputDir: './test-results' });
