// Acceptance Test
// Traces to: L2-010, L2-115
// Description: distance and pace follow the runner's speed, and a runner who stands still keeps the distance
import { expect, test } from '../../support/test';

test('standing still keeps the distance, and has no pace', async ({ app, clock, legs }) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1, seconds: 5 });
  await legs.goAt(0);
  await clock.run({ seconds: 30 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
  await expect(app.run.pace).toHaveText('—');
  await expect(app.run.message).toHaveText('You are standing still. The race goes on.');
  await legs.goAt(5);
  await clock.run({ seconds: 1 });
  await expect(app.run.pace).toHaveText('12:00');
});
