// Acceptance Test
// Traces to: L2-040, L2-093
// Description: two hours on a free run keep true time and distance, and the stored recording stays small
import { expect, test } from '../../support/test';

test('two hours give true time and distance, stored in under 1 MB', async ({
  app,
  clock,
  page,
}) => {
  test.setTimeout(120_000);
  await app.raceSetup.open();
  await app.raceSetup.choose('Free run');
  await app.raceSetup.startAt('10');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 5 });
  await clock.run({ minutes: 120 });
  await expect(page.getByTestId('distance-left')).toHaveText('20.00');
  await app.run.pause();
  await app.run.endButton.click();
  await app.run.question.getByRole('button', { name: 'Yes, end run' }).click();
  await app.runs.open();
  await expect(app.runs.runs).toContainText('20.00 km');
  await expect(app.runs.runs).toContainText('2:00:00');
  const bytes = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const opening = indexedDB.open('telo-run');
        opening.onsuccess = () => {
          const all = opening.result.transaction('runPoints').objectStore('runPoints').getAll();
          all.onsuccess = () => resolve(JSON.stringify(all.result).length);
        };
      }),
  );
  expect(bytes).toBeGreaterThan(100_000);
  expect(bytes).toBeLessThan(1_000_000);
});
