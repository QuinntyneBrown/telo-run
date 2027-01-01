// Acceptance Test
// Traces to: L2-098
// Description: no screen scrolls sideways or pushes a control off the page, from 320 to 1920 pixels
import { expect, test } from '../../support/test';

const widths = [320, 375, 576, 768, 992, 1200, 1920];
const screens = [
  '/',
  '/band',
  '/weight',
  '/music',
  '/settings/data',
  '/privacy',
  '/credits',
  '/help',
  '/nowhere',
];

for (const width of widths)
  test(`every screen fits ${width} pixels`, async ({ app, page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const screen of screens) {
      await page.goto(screen);
      await expect(app.information.title).toBeVisible();
      expect(await app.information.overflowing(), `${screen} at ${width}`).toEqual([]);
    }
  });

for (const width of widths)
  test(`the run and its finish fit ${width} pixels`, async ({ app, page, clock }) => {
    await page.setViewportSize({ width, height: 800 });
    await app.home.open();
    await app.home.quickStart('Run 10').click();
    // The clock is moved only once the run screen listens to it.
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 1 });
    await expect(app.run.pauseButton).toBeVisible();
    expect(await app.information.overflowing(), `the run at ${width}`).toEqual([]);
    await clock.run({ minutes: 31 });
    await expect(app.run.finishTime).toBeVisible();
    expect(await app.information.overflowing(), `the finish at ${width}`).toEqual([]);
  });
