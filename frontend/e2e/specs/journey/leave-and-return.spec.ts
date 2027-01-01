// Acceptance Test
// Traces to: L2-003, L2-013
// Description: going back asks first, and a second tab offers no start
import { expect, test } from '../../support/test';

test('going back during a run asks first, and the run goes on', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 20 });
  await page.goBack();
  await expect(page.getByRole('button', { name: /^(Keep running|Stay paused)$/ })).toBeVisible();
  await expect(page).toHaveURL('/run');
});

test('a second tab says a run is in progress and offers no start', async ({
  app,
  context,
  page,
}) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  const second = await context.newPage();
  await second.goto(new URL('/', page.url()).href);
  await expect(second.getByText('A run is in progress in another tab.')).toBeVisible();
  await expect(second.getByRole('button', { name: 'Run', exact: true })).toBeHidden();
});
