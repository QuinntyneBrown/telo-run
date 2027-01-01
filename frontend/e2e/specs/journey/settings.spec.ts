// Acceptance Test
// Traces to: L2-028, L2-074, L2-075
// Description: height, weight and units are saved on the device, and a saved weight gives a run its calories
import { expect, test } from '../../support/test';

test('height and weight are saved, and an impossible one names the range', async ({ app }) => {
  await app.settings.open();
  await expect(app.settings.heading).toBeVisible();
  await app.settings.saveBody('90', '70');
  await expect(app.settings.problem).toHaveText('Enter a height from 100 to 250 cm.');
  await expect(app.settings.height).toHaveValue('90');
  await app.settings.saveBody('175', '70,5');
  await expect(app.settings.status).toHaveText('Saved.');
  await app.settings.reload();
  await expect(app.settings.height).toHaveValue('175');
  await app.weight.open();
  await expect(app.weight.entries).toContainText('70.5 kg');
});

test('the chosen units are used at once and stay', async ({ app }) => {
  await app.settings.open();
  await app.settings.choose('Imperial');
  await expect(app.settings.status).toHaveText('Saved.');
  await app.weight.open();
  await app.weight.addWeight('154');
  await expect(app.weight.entries).toContainText('154.0 lb');
  await app.settings.open();
  await app.settings.choose('Metric');
  await app.weight.open();
  await expect(app.weight.entries).toContainText('69.9 kg');
});

test('a run after a weight is saved shows estimated calories', async ({ app, clock }) => {
  await app.settings.open();
  await app.settings.saveBody('175', '70');
  await expect(app.settings.status).toHaveText('Saved.');
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await app.run.openDetails();
  await expect(app.run.details).toContainText(/\d+ kcal, estimated/);
});

test('runs and progress read in miles when imperial is chosen', async ({ app, clock }) => {
  await app.settings.open();
  await app.settings.choose('Imperial');
  await expect(app.settings.status).toHaveText('Saved.');
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.runs.open();
  await expect(app.runs.runs).toContainText('3.11 mi');
  await expect(app.runs.runs).toContainText('/mi');
  await app.progress.open();
  await expect(app.progress.section('Distance')).toContainText('3.11 mi');
});
