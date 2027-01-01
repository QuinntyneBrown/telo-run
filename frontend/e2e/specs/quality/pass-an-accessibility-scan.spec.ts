// Acceptance Test
// Traces to: L2-101
// Description: an automated WCAG 2.2 AA scan of every screen finds no violation
import { expect, test } from '../../support/test';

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

for (const screen of screens)
  test(`${screen} passes the scan`, async ({ app, page }) => {
    await page.goto(screen);
    await expect(app.information.title).toBeVisible();
    expect(await app.information.violations()).toEqual([]);
  });

test('the run, its pause and its finish pass the scan', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  expect(await app.information.violations()).toEqual([]);
  await clock.run({ minutes: 1 });
  expect(await app.information.violations()).toEqual([]);
  await app.run.pause();
  expect(await app.information.violations()).toEqual([]);
  await app.run.resumeButton.click();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  expect(await app.information.violations()).toEqual([]);
});
