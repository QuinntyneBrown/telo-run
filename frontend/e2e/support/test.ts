import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { NotFoundPage } from '../pages/not-found.page';

interface Fixtures {
  app: { home: HomePage; notFound: NotFoundPage };
}

/**
 * Every spec uses this. It fails a test on a page error, a console error or a request that leaves the app's own files,
 * so a test can never reach a backend.
 */
export const test = base.extend<Fixtures>({
  app: async ({ page, baseURL }, use) => {
    const faults: string[] = [];
    page.on('pageerror', (error) => faults.push(`page error: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') faults.push(`console error: ${message.text()}`);
    });
    await page.route(
      (url) => url.origin !== new URL(baseURL ?? '').origin,
      async (route) => {
        faults.push(`unexpected request: ${route.request().url()}`);
        await route.abort();
      },
    );
    await use({ home: new HomePage(page), notFound: new NotFoundPage(page) });
    expect(faults).toEqual([]);
  },
});

export { expect };
