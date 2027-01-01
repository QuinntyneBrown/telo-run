// Acceptance Test
// Traces to: L2-087
// Description: the app asks for no account and sets no cookie, from home to a finished run
import { expect, test } from '../../support/test';

test('no cookie is set, and no account is asked for', async ({ app, clock, context, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  expect(await context.cookies()).toEqual([]);
  for (const path of ['/settings', '/weight']) {
    await page.goto(path);
    await expect(app.information.title).toBeVisible();
    await expect(page.locator('input[type="password"], input[type="email"]')).toHaveCount(0);
  }
});
