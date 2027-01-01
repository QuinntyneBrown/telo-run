// Acceptance Test
// Traces to: L2-086
// Description: a finished run that cannot be stored is said so, kept, and stored on trying again
import { expect, test } from '../../support/test';

test('a finished run that does not fit is stored on trying again', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  // Storage is full for finished runs only.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    Object.assign(window, { freeSpace: () => (IDBObjectStore.prototype.put = put) });
    IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args) {
      if (this.name === 'runs') throw new DOMException('full', 'QuotaExceededError');
      return put.apply(this, args);
    };
  });
  await clock.run({ minutes: 31 });
  await expect(page.getByRole('alert')).toContainText('This run is not stored yet.');
  await page.evaluate(() => (window as unknown as { freeSpace(): void }).freeSpace());
  await page.getByRole('button', { name: 'Try storing again' }).click();
  await expect(page.getByRole('alert')).toBeHidden();
  await app.runs.open();
  await expect(app.runs.runs).toContainText('5.00 km');
});

test('saves that fail during a run are said once, and the run goes on', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await clock.run({ minutes: 1 });
  await expect(page.getByText('This run cannot be saved as you go.')).toHaveCount(1);
  await expect(page.getByTestId('distance-left')).toHaveText('4.85');
});
