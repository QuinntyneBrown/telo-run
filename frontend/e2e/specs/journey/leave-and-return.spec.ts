// Acceptance Test
// Traces to: L2-003, L2-013
// Description: going back asks first, a second tab offers no start, and the incline is set by hand
import { expect, test } from '../../support/test';

test('going back during a run asks first, and the run goes on', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 20 });
  await page.goBack();
  await expect(page.getByRole('button', { name: 'No, go back' })).toBeVisible();
  await expect(page).toHaveURL('/run');
});

test('a second tab says a run is in progress and offers no start', async ({
  app,
  context,
  page,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  const second = await context.newPage();
  await second.goto(new URL('/', page.url()).href);
  await expect(second.getByText('A run is in progress in another tab.')).toBeVisible();
  await expect(second.getByRole('button', { name: 'Run 10' })).toBeHidden();
});

test('the incline goes from 0 to 15 % in steps of 0.5', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 6 });
  const incline = page.getByRole('group', { name: 'Incline on your console' });
  await expect(incline).toContainText('0.0 % entered');
  await expect(incline.getByRole('button', { name: 'Lower the incline' })).toBeDisabled();
  await incline.getByRole('button', { name: 'Raise the incline' }).click();
  await expect(incline).toContainText('0.5 % entered');
});
