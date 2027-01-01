// Acceptance Test
// Traces to: L2-046, L2-047
// Description: a moving start, and a finish that is the result
import { expect, test } from '../../support/test';

test('everyone crosses the line together at zero', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  await expect(app.run.countdown).toHaveText('5');
  await clock.run({ seconds: 2 });
  await expect(app.run.countdown).toHaveText('3');
  await expect(
    app.run.course.everyone.filter({ hasText: /, [1-9]\d* m before the line$/ }),
  ).toHaveCount(8);
  await clock.run({ seconds: 3 });
  await expect(app.run.course.everyone.filter({ hasText: /, on the line$/ })).toHaveCount(8);
  await clock.run({ seconds: 1 });
  await expect(app.run.course.everyone.filter({ hasText: /, [1-9]\d* m$/ })).toHaveCount(8);
});

test('the finish is the result, exact to a tenth, and stays', async ({ app, clock }) => {
  await app.home.open();
  await app.home.openOtherSpeed();
  await app.home.speed.openAll();
  await app.home.speed.choose(11);
  await app.home.startAtOtherSpeed();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 30 });
  await expect(app.run.finishTime).toHaveText('27:16.4');
  await expect(app.run.result).toHaveText('1st of 8');
  await expect(app.run.message).toHaveText('Slow the belt at the console, then walk for a while.');
  await clock.run({ minutes: 1 });
  await expect(app.run.finishTime).toHaveText('27:16.4');
});

test('later runners get projected times', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 40 });
  await expect(app.run.finishTime).toHaveText('37:30.0');
  await expect(app.run.result).toHaveText('6th of 8');
  await app.run.openDetails();
  await expect(app.run.details.getByRole('row')).toHaveCount(9);
  await expect(app.run.details.getByRole('row', { name: /projected/ })).toHaveCount(2);
  await expect(app.run.details).toContainText('Calories —');
});

test('run again starts the same race at once', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 35 });
  await expect(app.run.finishTime).toHaveText('30:00.0');
  await app.run.runAgain();
  await expect(app.run.countdown).toHaveText('5');
  await expect(app.run.speed.value).toContainText('10.0');
  await clock.run({ minutes: 1, seconds: 5 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
});
