// Acceptance Test
// Traces to: L2-075, L2-076, L2-077
// Description: the runner keeps a weight log with a trend, a goal and an undo, in neutral words
import { expect, test } from '../../support/test';

test('a new log explains what will appear', async ({ app }) => {
  await app.weight.open();
  await expect(app.weight.heading).toBeVisible();
  await expect(app.weight.summary).toContainText('Add two weights to see your trend.');
  await expect(app.weight.chart).toBeHidden();
});

test('weights show their trend, total change and goal, and stay after a reload', async ({
  app,
}) => {
  await app.weight.open();
  await app.weight.addWeight('80', '2026-01-01');
  await app.weight.addWeight('79,0', '2026-01-04');
  await app.weight.addWeight('78.0', '2026-01-07');
  await expect(app.weight.trend).toContainText('79.0 kg');
  await expect(app.weight.summary).toContainText('2.0 kg less since 1 January');
  await app.weight.setGoal('75');
  await expect(app.weight.summary).toContainText('3.0 kg to your goal');
  await expect(app.weight.chart).toBeVisible();
  await app.weight.reload();
  await expect(app.weight.entries).toHaveCount(3);
  await expect(app.weight.summary).toContainText('3.0 kg to your goal');
});

test('a second weight on a date replaces the first and says so', async ({ app }) => {
  await app.weight.open();
  await app.weight.addWeight('80');
  await app.weight.addWeight('81');
  await expect(app.weight.status).toHaveText('Replaced the weight for that date.');
  await expect(app.weight.entries).toHaveCount(1);
});

test('a future date or an impossible weight is refused with the reason', async ({ app }) => {
  await app.weight.open();
  await app.weight.addWeight('80', '2999-01-01');
  await expect(app.weight.problem).toHaveText('That date is in the future.');
  await app.weight.addWeight('8', '2026-01-01');
  await expect(app.weight.problem).toHaveText('Enter a weight from 25 to 300 kg.');
  await expect(app.weight.entries).toHaveCount(0);
});

test('a deletion can be undone for 8 seconds', async ({ app, clock }) => {
  await app.weight.open();
  await app.weight.addWeight('80', '2026-01-01');
  await app.weight.delete('1 January 2026');
  await expect(app.weight.entries).toHaveCount(0);
  await app.weight.undo();
  await expect(app.weight.entries).toHaveCount(1);
  await app.weight.delete('1 January 2026');
  // The offer starts once the deletion is stored.
  await expect(app.weight.undoOffer()).toBeVisible();
  await clock.run({ seconds: 8 });
  await expect(app.weight.undoOffer()).toBeHidden();
});
