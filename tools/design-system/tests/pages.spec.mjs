import { readdirSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { docs, expect, test } from './fixtures.mjs';

const pages = ['index.html'];
for (const folder of ['foundations', 'components', 'patterns'])
  for (const file of readdirSync(new URL(`design-system/${folder}/`, docs))) pages.push(`${folder}/${file}`);

test('the system has its foundations, components and patterns', () => {
  const count = (folder) => pages.filter((path) => path.startsWith(folder)).length;
  expect(count('foundations')).toBe(12);
  expect(count('components')).toBeGreaterThanOrEqual(40);
  expect(count('patterns')).toBeGreaterThanOrEqual(8);
});

for (const path of pages)
  for (const width of [360, 1280])
    test(`${path} is complete by day and at night at ${width} px`, async ({ system, page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 800 });
      for (const theme of ['light', 'dark']) {
        await system.open(path, theme);
        await expect(system.title, theme).toHaveCount(1);
        expect.soft(await system.sideways(), `${theme}: scrolls sideways`).toBe(0);
        expect.soft(await system.broken(), theme).toEqual([]);
        // The mocks in the frames have their own tests.
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .exclude('iframe')
          .analyze();
        const found = violations.map((rule) => `${rule.id}: ${rule.nodes.map((node) => node.target).join(', ')}`);
        expect.soft(found, theme).toEqual([]);
      }
    });
