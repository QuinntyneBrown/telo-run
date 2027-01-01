// Acceptance Test
// Traces to: L2-035
// Description: a reload during a run loses at most 5 seconds, and the runner continues, keeps or discards it
import { expect, test } from '../../support/test';

const interrupted = async ({ app, clock, page }: Parameters<Parameters<typeof test>[2]>[0]) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 6 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'A run was not finished' })).toBeVisible();
};

test('continues paused, with no more than 5 seconds missing', async ({ app, clock, page }) => {
  await interrupted({ app, clock, page } as never);
  await page.getByRole('button', { name: 'Continue it' }).click();
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume' }).click();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.runs.open();
  await expect(app.runs.runs).toContainText('5.00 km');
  await expect(app.runs.runs).toContainText('30:00');
});

test('keeps it as it stands', async ({ app, clock, page }) => {
  await interrupted({ app, clock, page } as never);
  await page.getByRole('button', { name: 'Keep it' }).click();
  await expect(page.getByRole('heading', { name: 'A run was not finished' })).toBeHidden();
  await app.runs.open();
  await expect(app.runs.runs).toContainText(/0\.9\d km|1\.00 km/);
});

test('discards it for good', async ({ app, clock, page }) => {
  await interrupted({ app, clock, page } as never);
  await page.getByRole('button', { name: 'Discard it' }).click();
  await expect(page.getByRole('heading', { name: 'A run was not finished' })).toBeHidden();
  await page.reload();
  // The race was started once, so Home offers it again.
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A run was not finished' })).toBeHidden();
});
