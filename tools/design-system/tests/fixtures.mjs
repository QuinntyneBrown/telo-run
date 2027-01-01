import { test as base } from '../../mocks/tests/fixtures.mjs';
import { ComponentPage } from '../pages/component-page.mjs';
import { DesignSystemPage } from '../pages/design-system-page.mjs';
import { MockStylesPage } from '../pages/mock-styles-page.mjs';

export { docs, expect, mocks, readDoc } from '../../mocks/tests/fixtures.mjs';

export const test = base.extend({
  system: async ({ page }, use) => use(new DesignSystemPage(page)),
  component: async ({ page }, use) => use(new ComponentPage(page)),
  styles: async ({ page }, use) => use(new MockStylesPage(page)),
});
