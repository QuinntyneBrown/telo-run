// Acceptance Test
// Traces to: L2-091
// Description: after the first load every screen opens without a connection, and a run works
import { expect, test } from '../../support/test';

test.use({ serviceWorkers: 'allow' });

test('every screen opens offline after the first load', async ({ app, context, page }) => {
  await app.home.open();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  // A first load is not controlled by its own worker; the next one is, and the worker has its files by then.
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const names = await caches.keys();
        const sizes = await Promise.all(
          names.map(async (name) => (await (await caches.open(name)).keys()).length),
        );
        return sizes.reduce((sum, size) => sum + size, 0);
      }),
    )
    .toBeGreaterThan(20);
  // The first visit is finished only once the course is on the device.
  await app.settings.open();
  await expect(page.getByText('Ready offline')).toBeVisible({ timeout: 60_000 });
  await context.setOffline(true);
  for (const address of [
    '/',
    '/race',
    '/band',
    '/runs',
    '/progress',
    '/weight',
    '/music',
    '/help',
  ]) {
    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  await page.goto('/');
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
});
