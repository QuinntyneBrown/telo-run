// Acceptance Test
// Traces to: L2-034, L2-080
// Description: a finished run is stored, listed with its best efforts, and can be deleted with an undo
import { expect, test } from '../../support/test';

test('a finished race is listed with its best efforts and survives a reload', async ({
  app,
  page,
  clock,
}) => {
  await app.runs.open();
  await expect(app.runs.empty).toBeVisible();
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.runs.open();
  await expect(app.runs.runs).toHaveCount(1);
  await expect(app.runs.runs).toContainText('5.00 km');
  await expect(app.runs.runs).toContainText('30:00');
  await expect(app.runs.bests).toContainText('1 km');
  await expect(app.runs.bests).toContainText('6:00');
  await expect(app.runs.bests).toContainText('estimated from your steps');
  await page.reload();
  await expect(app.runs.runs).toHaveCount(1);
  await app.runs.deleteFirst();
  await expect(app.runs.runs).toHaveCount(0);
  await app.runs.undo();
  await expect(app.runs.runs).toHaveCount(1);
});

// Traces to: L2-078
test('a run in the history opens its results, with speed over the run', async ({
  app,
  page,
  clock,
}) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(app.run.raceThis).toBeVisible();
  await app.runs.open();
  await app.runs.runs.getByRole('link', { name: /^Results/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('5.00 km race');
  await expect(page.getByRole('img', { name: /^Speed over the run/ })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Splits' }).getByRole('listitem')).toHaveCount(5);
  await expect(page.getByText('Heart rate: none')).toBeVisible();
  await expect(page.getByText("estimated from your band's steps and your stride")).toBeVisible();
  await expect(page.getByText(/entered by you/)).toHaveCount(0);
});
