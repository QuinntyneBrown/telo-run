import { expect, manifest, mocks, test } from './fixtures.mjs';

// One test for each screen and size, which opens every state of it.
for (const screen of manifest.screens) {
  for (const width of [360, 768, 1280]) {
    test(`${screen.kind} ${screen.id} is sound at ${width} px in every state`, async ({
      mock,
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 768 ? 1024 : 800 });
      for (const { path } of mocks.filter((item) => item.screen === screen)) {
        await mock.open(path, { chrome: true });
        expect.soft(await mock.sidewaysScroll(), `${path} scrolls sideways`).toBe(0);
        expect.soft(await mock.structureFaults(), path).toEqual([]);
      }
    });
  }
}
