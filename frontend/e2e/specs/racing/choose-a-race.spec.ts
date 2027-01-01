// Acceptance Test
// Traces to: L2-036, L2-037
// Description: the runner chooses distance, level and field, and the choices are kept
import { expect, test } from '../../support/test';

test('5 km, steady and 7 runners are chosen at first', async ({ app }) => {
  await app.raceSetup.open();
  await expect(app.raceSetup.heading).toBeVisible();
  for (const name of ['5 km', 'Steady, 5 km in 35:00', '7'])
    await expect(app.raceSetup.choice(name)).toBeChecked();
});

test('a chosen race runs over its distance with its field, and is kept', async ({ app, clock }) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('1 mile');
  await app.raceSetup.choose('Fast, 5 km in 22:00');
  await app.raceSetup.choose('3');
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 9 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.result).toContainText('of 4');
  await app.raceSetup.open();
  for (const name of ['1 mile', 'Fast, 5 km in 22:00', '3'])
    await expect(app.raceSetup.choice(name)).toBeChecked();
});

test('an own distance outside the range says what is accepted', async ({ app }) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('My own');
  await app.raceSetup.ownDistance.fill('60');
  await expect(app.raceSetup.problem).toHaveText('Enter a distance from 0.5 to 42.2 km.');
  await expect(app.raceSetup.start).toBeDisabled();
  await app.raceSetup.ownDistance.fill('3,5');
  await expect(app.raceSetup.start).toBeEnabled();
});
