// Acceptance Test
// Traces to: L2-002, L2-028
// Description: one press repeats the last race, one more races it as a ghost, and imperial reaches the run
import { expect, test } from '../../support/test';

test('Home repeats the last race in one press, or races it as a ghost', async ({
  app,
  clock,
  page,
}) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('1 mile');
  await app.raceSetup.choose('3');
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
  await expect(app.run.finishTime).toBeVisible();

  await app.home.open();
  await page.getByRole('button', { name: 'Repeat last run: 1.61 km at 12 km/h' }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
  await expect(app.run.result).toContainText('of 4');

  await app.home.open();
  await page.getByRole('button', { name: 'Race it as a ghost' }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
  await expect(app.run.result).toContainText('of 2');
});

test('the run screen and result read in miles when imperial is chosen', async ({
  app,
  clock,
  page,
}) => {
  await app.settings.open();
  await app.settings.choose('Imperial');
  await expect(app.settings.status).toHaveText('Saved.');
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 30 });
  await expect(page.getByTestId('pace')).toHaveText('9:39');
  await expect(page.getByText('Pace /mi')).toBeVisible();
  await expect(page.getByText('Mi left')).toBeVisible();
  await expect(page.getByTestId('distance-left')).toHaveText(/^3\.0\d$/);
});

// Traces to: L2-048
test('results show splits, and offer to race the run or see progress', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await app.run.openDetails();
  const splits = page.getByRole('list', { name: 'Splits' }).getByRole('listitem');
  await expect(splits).toHaveCount(5);
  await expect(splits.first()).toHaveText(/1\.00 km\s*6:00/);
  await expect(page.getByRole('link', { name: 'Progress' })).toBeVisible();
  await page.getByRole('button', { name: 'Race this run' }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.result).toContainText('of 2');
});
