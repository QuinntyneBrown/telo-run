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
  await clock.run({ minutes: 9 });
  await expect(app.run.finishTime).toBeVisible();

  await app.runs.open();
  await page.getByRole('button', { name: 'Race it' }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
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
