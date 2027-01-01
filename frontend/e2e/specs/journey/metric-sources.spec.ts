// Acceptance Test
// Traces to: L2-027, L2-031
// Description: one press says where each number comes from, during a run and on its results
import { expect, test } from '../../support/test';

test('each number says its source and formula, during a run and after it', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  for (const [number, title] of [
    [app.run.pace, 'Pace: estimated'],
    [app.run.distanceLeft, 'Distance left: estimated'],
    [app.run.place, 'Place: calculated'],
    [app.run.heartRate, 'Heart rate: '],
  ] as const) {
    await app.run.ask(number);
    await expect(app.run.source).toContainText(title);
  }
  await app.run.source.getByRole('button', { name: 'Close' }).click();
  await expect(app.run.source).toBeHidden();

  await app.run.openMore();
  await expect(app.run.more).toContainText(/Time\s*0:5\d/);
  await app.run.more.getByRole('button', { name: /^Calories/ }).click();
  await expect(app.run.source).toContainText('ACSM');
  await app.run.more.getByRole('button', { name: /^Steps/ }).click();
  await expect(app.run.source).toContainText('Steps: simulated');
  await app.run.more.getByRole('button', { name: 'End run' }).click();
  await app.run.question.getByRole('button', { name: 'Keep running' }).click();
  await expect(app.run.pauseButton).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await app.run.openDetails();
  await page.getByText('Where the numbers come from').click();
  await expect(page.getByText('Calories: estimated')).toBeVisible();
});
