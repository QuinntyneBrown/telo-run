import AxeBuilder from '@axe-core/playwright';
import { expect, manifest, mocks, test } from './fixtures.mjs';

// WCAG 2.2 A and AA, by day on a laptop and at night on a phone.
const views = [
  { theme: 'light', width: 1280, height: 800 },
  { theme: 'dark', width: 360, height: 800 },
];

for (const screen of manifest.screens) {
  for (const { theme, width, height } of views) {
    test(`${screen.kind} ${screen.id} passes axe at ${width} px, ${theme}`, async ({
      mock,
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const { path } of mocks.filter((item) => item.screen === screen)) {
        await mock.open(path, { theme, chrome: true });
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const found = violations.map(
          (rule) => `${rule.id}: ${rule.nodes.map((node) => node.target).join(', ')}`,
        );
        expect.soft(found, path).toEqual([]);
      }
    });
  }
}
