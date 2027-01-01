import { test as base } from '../../mocks/tests/fixtures.mjs';
import { MockStylesPage } from '../pages/mock-styles-page.mjs';

export { docs, expect, mocks, readDoc } from '../../mocks/tests/fixtures.mjs';

export const test = base.extend({
  styles: async ({ page }, use) => use(new MockStylesPage(page)),
});
