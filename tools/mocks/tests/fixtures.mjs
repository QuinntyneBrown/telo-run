import { readFile } from 'node:fs/promises';
import { test as base } from '@playwright/test';
import { GalleryPage } from '../pages/gallery-page.mjs';
import { MockPage } from '../pages/mock-page.mjs';
import { serveMocks } from '../serve.mjs';

export { expect } from '@playwright/test';

export const docs = new URL('../../../docs/', import.meta.url);
export const readDoc = (path) => readFile(new URL(path, docs), 'utf8');
export const manifest = JSON.parse(await readDoc('mocks/manifest.json'));
const folders = { page: 'pages', dialog: 'dialogs', notification: 'notifications' };

/** Every mock: its screen, its state, its path and the state of the design that it draws. */
export const mocks = manifest.screens.flatMap((screen) =>
  screen.states.map((state) => ({
    screen,
    state,
    path: `${folders[screen.kind]}/${screen.id}/${state}`,
    design: screen.design[state],
  })),
);

export const test = base.extend({
  server: [
    async ({}, use) => {
      const server = await serveMocks();
      await use(server);
      await server.close();
    },
    { scope: 'worker' },
  ],
  baseURL: async ({ server }, use) => use(server.address),
  // What went wrong on the page, whoever asked. A mock makes no request to anywhere but its own folder.
  faults: [
    async ({ page, server }, use) => {
      const faults = [];
      page.on('pageerror', (error) => faults.push(`${page.url()}: ${error.message}`));
      page.on(
        'console',
        (message) => message.type() === 'error' && faults.push(`${page.url()}: ${message.text()}`),
      );
      await page.route(
        (url) => url.origin !== server.address,
        (route) => {
          faults.push(`${page.url()} asked for ${route.request().url()}`);
          return route.abort();
        },
      );
      await use(faults);
      base.expect(faults).toEqual([]);
    },
    { auto: true },
  ],
  mock: async ({ page }, use) => use(new MockPage(page)),
  gallery: async ({ page }, use) => use(new GalleryPage(page)),
});
