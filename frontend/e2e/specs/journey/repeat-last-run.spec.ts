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
  await clock.run({ minutes: 11 });
  await expect(app.run.finishTime).toBeVisible();

  await expect(app.run.raceThis).toBeVisible();

  await app.home.open();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1.61 km race');
  await expect(page.getByRole('main')).toContainText('Against seven simulated runners');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 11 });
  await expect(app.run.result).toContainText('of 4');

  await app.home.open();
  await page.getByRole('button', { name: 'Change' }).click();
  await page.getByRole('radio', { name: 'My last run' }).check();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 11 });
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
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 30 });
  await expect(page.getByTestId('pace')).toHaveText('9:39');
  await expect(page.getByText('Pace /mi')).toBeVisible();
  await expect(page.getByText('Miles left')).toBeVisible();
  await expect(page.getByTestId('distance-left')).toHaveText(/^3\.0\d$/);
});

// Traces to: L2-048
test('results show splits, and offer to race the run or see progress', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.race('Run', 10);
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

// Traces to: L2-048
test('a faster run is named a new best, with sources and heart rate', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.raceSetup.open();
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 26 });
  await app.run.openDetails();
  const details = page.getByRole('region', { name: 'Details' });
  await expect(details).toContainText('New best 5 km: 25:00, 5:00 faster');
  await expect(details).toContainText('Distance and pace: estimated');
  await expect(details).toContainText('Heart rate: none');
});

// Traces to: L2-078, L2-080
test('the history names the race and place, and offers a start when empty', async ({
  app,
  clock,
  page,
}) => {
  await app.runs.open();
  await expect(page.getByRole('link', { name: 'Start a run' })).toBeVisible();
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.runs.open();
  await expect(app.runs.runs).toContainText(/5\.00 km race, \d(st|nd|rd|th) of 8/);
});
