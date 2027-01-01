// Acceptance Test
// Traces to: L2-027, L2-031
// Description: one press says where each number comes from, during a run and on its results
import { expect, test } from '../../support/test';

test('each number says its source and formula, during a run and after it', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  await page.getByRole('button', { name: 'Where the numbers come from' }).click();
  const panel = page.getByRole('region', { name: 'Where the numbers come from' });
  await expect(panel).toContainText('Speed: entered');
  await expect(panel).toContainText('Incline: entered');
  await expect(panel).toContainText('Pace: calculated');
  await expect(panel).toContainText('Distance: calculated');
  await expect(panel).toContainText('Heart rate: none');
  await expect(panel).toContainText('Calories: estimated');
  await expect(panel).toContainText('ACSM');
  await panel.getByRole('button', { name: 'Close' }).click();
  await expect(panel).toBeHidden();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await page.getByText('Where the numbers come from').click();
  await expect(page.getByText('Calories: estimated')).toBeVisible();
});
