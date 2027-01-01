// Acceptance Test
// Traces to: L2-114
// Description: everything below the line of a race is the mock's, pixel for pixel, with the app's own numbers
import type { Page } from '@playwright/test';
import { DesignPage, dotsOf, wordsOf } from '../../pages/design.page';
import { expect, test } from '../../support/test';

const sizes = [
  [1280, 800],
  [1920, 1080],
  [768, 1024],
  [360, 800],
  [844, 390],
] as const;

/** How many pixels differ, and in how many of them. */
async function differing(page: Page, mock: string): Promise<string> {
  const band = page.locator('section.band');
  // No button is under the pointer in the design.
  await page.mouse.move(0, 0);
  const design = await DesignPage.open(page, mock);
  await design.say(await wordsOf(band));
  await design.place(await dotsOf(band));
  const still = { animations: 'disabled' } as const;
  const [app, drawn] = [await band.screenshot(still), await design.band.screenshot(still)];
  await design.close();
  return page.evaluate(
    async (pictures) => {
      const [a, b] = await Promise.all(
        pictures.map(async (picture) => {
          const bytes = Uint8Array.from(atob(picture), (char) => char.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height);
        }),
      );
      if (a!.width !== b!.width || a!.height !== b!.height)
        return `app ${a!.width} × ${a!.height}, mock ${b!.width} × ${b!.height}`;
      const one = new Uint32Array(a!.data.buffer);
      const two = new Uint32Array(b!.data.buffer);
      return `${one.filter((pixel, index) => pixel !== two[index]).length} differing`;
    },
    [app.toString('base64'), drawn.toString('base64')],
  );
}

for (const [width, height] of sizes)
  test(`the race is the design at ${width} × ${height}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await app.home.open();
    await app.home.race('Jog', 9);
    await expect(app.run.countdown).toBeVisible();
    await expect.soft(app.run.countdown).toHaveText('5');
    expect.soft(await differing(page, 'pages/countdown/default'), 'countdown').toBe('0 differing');
    await clock.run({ minutes: 9 });
    await expect(app.run.pauseButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/default'), 'race').toBe('0 differing');
    await app.run.pause();
    await expect(app.run.resumeButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/paused'), 'paused').toBe('0 differing');
    await app.run.resume();
    await expect(app.run.countdown).toHaveText('5');
    expect.soft(await differing(page, 'pages/countdown/resuming'), 'resuming').toBe('0 differing');
    await clock.run({ minutes: 40 });
    await expect(app.run.finishTime).toBeVisible();
    expect.soft(await differing(page, 'pages/finish/default'), 'finish').toBe('0 differing');
  });
