// Acceptance Test
// Traces to: L2-012
// Description: results offer the console's distance, ask about a far value, and history follows
import { expect, test } from '../../support/test';

test('results take the distance the console shows', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  const field = page.getByLabel('Distance on the console, in km');
  await field.fill('9');
  await page.getByRole('button', { name: 'Use it', exact: true }).click();
  await expect(page.getByText('That is far from 5.00 km. Is it right?')).toBeVisible();
  await field.fill('5,2');
  await page.getByRole('button', { name: 'Use it', exact: true }).click();
  await expect(page.getByText('Distance corrected by you to 5.20 km.')).toBeVisible();
  await expect(field).toBeHidden();
  await app.runs.open();
  await expect(app.runs.runs).toContainText('5.2');
});
