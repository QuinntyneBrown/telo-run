// Acceptance Test
// Traces to: L2-001, L2-015, L2-106
// Description: a new runner starts the first race with one press
import { expect, test } from '../../support/test';

test('Home is the race, the safety notice and three starts', async ({ app }) => {
  await app.home.open();
  await expect(app.home.heading).toBeInViewport();
  await expect(app.home.field).toBeInViewport();
  for (const name of ['Walk 5', 'Jog 8', 'Run 10'] as const)
    await expect(app.home.quickStart(name)).toBeInViewport();
  await expect(app.home.safety).toBeInViewport();
  await expect(app.home.safety).toContainText('cannot start, slow or stop');
  await expect(app.home.safety).toContainText('Clip on the safety key');
  await expect(app.home.safety).toContainText('The safety key and the console always win');
  await expect(app.home.fields).toHaveCount(0);
});

for (const [name, speed] of [
  ['Walk 5', '5.0'],
  ['Jog 8', '8.0'],
  ['Run 10', '10.0'],
] as const)
  test(`one press on ${name} begins the countdown at that speed`, async ({ app, page }) => {
    await app.home.open();
    await app.home.quickStart(name).click();
    await expect(app.run.countdown).toHaveText('5');
    await expect(app.run.speed.value).toContainText(speed);
    await expect(page).toHaveURL('/run');
  });

test('another speed is one press away', async ({ app }) => {
  await app.home.open();
  await app.home.openOtherSpeed();
  await app.home.speed.step('+0.5');
  await app.home.startAtOtherSpeed();
  await expect(app.run.countdown).toHaveText('5');
  await expect(app.run.speed.value).toContainText('8.5');
});

test('a run needs a start, so its address alone leads Home', async ({ app, page }) => {
  await page.goto('/run');
  await expect(app.home.heading).toBeVisible();
});

test.describe('when the run screen cannot be loaded', () => {
  test.use({ expectedErrors: [/ERR_FAILED/] });

  test('Home says so, and the same press works afterwards', async ({ app, page }) => {
    await app.home.open();
    await expect(app.home.heading).toBeVisible();
    await page.route('**/chunk-*.js', (route) => route.abort());
    await app.home.quickStart('Jog 8').click();
    await expect(app.home.problem).toHaveText('The run did not open. Press start again.');
    await page.unroute('**/chunk-*.js');
    await app.home.quickStart('Jog 8').click();
    await expect(app.run.countdown).toHaveText('5');
  });
});

// Traces to: L2-002
test('Change chooses the distance and who to race, and one Start uses them', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await page.getByRole('button', { name: 'Change' }).click();
  await page.getByRole('radio', { name: '10 km' }).check();
  await page.getByRole('radio', { name: 'Nobody' }).check();
  // Nothing has been run, so there is no last run to race.
  await expect(page.getByRole('radio', { name: 'My last run' })).toBeHidden();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 10 });
  await expect(page.getByTestId('distance-left')).toHaveText(/^9\.9\d$/);
  await expect(page.getByTestId('place')).toContainText('of 1');
});
