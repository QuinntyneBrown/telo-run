// Acceptance Test
// Traces to: L2-074
// Description: results of a first run offer height and weight, and the run then gets its calories
import { expect, test } from '../../support/test';

test('a weight added after the first run works out its calories', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await app.run.openDetails();
  await page.getByRole('link', { name: 'Add height and weight' }).click();
  await page.getByRole('textbox', { name: /^Weight in/ }).fill('70');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Saved.');
  await app.runs.open();
  await page.getByRole('link', { name: /^Results/ }).click();
  await expect(page.getByText(/^\d{3} kcal, estimated$/)).toBeVisible();
});
