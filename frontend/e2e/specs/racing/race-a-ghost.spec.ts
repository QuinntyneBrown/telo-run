// Acceptance Test
// Traces to: L2-041, L2-042
// Description: a kept run is raced again, from the history or from race setup
import { expect, test } from '../../support/test';

test('with no kept run, race setup says how to get one', async ({ app, page }) => {
  await app.raceSetup.open();
  await expect(page.getByText('No kept run covers this distance yet.')).toBeVisible();
});

test('a finished run is raced from the history and from race setup', async ({
  app,
  clock,
  page,
}) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('1 mile');
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 11 });
  await expect(app.run.finishTime).toBeVisible();

  await expect(app.run.raceThis).toBeVisible();

  await app.runs.open();
  await page.getByRole('button', { name: 'Race it' }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 11 });
  await expect(app.run.result).toContainText('of 2');

  await app.raceSetup.open();
  await expect(app.raceSetup.choice('5 km')).toBeVisible();
  await expect(page.getByRole('radio', { name: /Around my pace, 5 km in/ })).toBeVisible();
  await page.getByRole('checkbox', { name: /1 January 2027.*best at this distance/ }).check();
  await page.getByRole('checkbox', { name: 'No simulated runners' }).check();
  await app.raceSetup.start.click();
  await expect(app.run.countdown).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'You, 1 Jan' })).toBeVisible();

  await app.raceSetup.open();
  await app.raceSetup.choose('5 km');
  await expect(
    page.getByRole('checkbox', { name: /shorter than this race/ }).first(),
  ).toBeDisabled();
});

// Traces to: L2-012
test('a run takes the distance the runner gives, and gives it back', async ({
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
  await app.runs.open();
  const correct = async (km: string) => {
    await page.getByRole('button', { name: 'Correct distance' }).click();
    await page.getByRole('textbox', { name: 'Distance you ran, in km' }).fill(km);
    await page.getByRole('button', { name: 'Use it' }).click();
  };
  await correct('5,2');
  await expect(app.runs.runs).toContainText('5.20 km');
  await expect(app.runs.runs).toContainText('corrected by you');
  await expect(app.runs.runs).toContainText('5:46 /km');
  await page.getByRole('button', { name: 'Undo correction' }).click();
  await expect(app.runs.runs).toContainText('5.00 km');
  await correct('9');
  await expect(page.getByText('That is far from 5.00 km. Is it right?')).toBeVisible();
  await expect(app.runs.runs).toContainText('5.00 km');
  await page.getByRole('button', { name: 'Yes, use it' }).click();
  await expect(app.runs.runs).toContainText('9.00 km');
});
