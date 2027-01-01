// Acceptance Test
// Traces to: L2-029, L2-031
// Description: calories are explained, and a run without a weight offers to add one
import { expect, test } from '../../support/test';

test('help names the equations, their inputs and their sources', async ({ page }) => {
  await page.goto('/help');
  const section = page.getByRole('region', { name: 'How calories are estimated' });
  for (const words of ['American College of Sports Medicine', 'Keytel', 'weight', 'differ'])
    await expect(section).toContainText(words);
});

test('a run without a weight offers to add one', async ({ app, clock, page }) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('1 mile');
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
  await app.run.openDetails();
  await page.getByRole('link', { name: 'Add your weight for calories' }).click();
  await expect(page).toHaveURL('/weight');
});
