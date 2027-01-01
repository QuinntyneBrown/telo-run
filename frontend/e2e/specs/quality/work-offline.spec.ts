// Acceptance Test
// Traces to: L2-096
// Description: after the first load every screen opens, and a race finishes, with no network
import { expect, test } from '../../support/test';

test.use({ serviceWorkers: 'allow' });

test('every screen opens and a race runs with the network cut', async ({
  app,
  page,
  context,
  clock,
}) => {
  await app.home.open();
  // The worker has fetched the whole app once it controls the page after a reload.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);

  await app.weight.open();
  await expect(app.weight.heading).toBeVisible();
  await app.data.open();
  await expect(app.data.heading).toBeVisible();
  await app.band.open();
  await expect(app.band.heading).toBeVisible();
  await app.information.goToHelp();
  await expect(app.information.title).toHaveText('Help and safety');

  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.home.heading).toBeHidden();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
});
