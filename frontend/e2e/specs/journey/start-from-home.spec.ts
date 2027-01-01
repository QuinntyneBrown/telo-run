// Acceptance Test
// Traces to: L2-001, L2-015, L2-106
// Description: a new runner starts the first race with one press
import { expect, test } from '../../support/test';

test('Home is the race, the safety notice and three starts', async ({ app }) => {
  await app.home.open();
  await expect(app.home.heading).toBeInViewport();
  await expect(app.home.field).toBeInViewport();
  for (const name of ['Walk', 'Jog', 'Run'] as const)
    await expect(app.home.quickStart(name)).toBeInViewport();
  await expect(app.home.safety).toBeInViewport();
  await expect(app.home.safety).toContainText('not connected to your treadmill');
  await expect(app.home.safety).toContainText('Clip on its safety key');
  await expect(app.home.fields).toHaveCount(0);
});

for (const name of ['Walk', 'Jog', 'Run'] as const)
  test(`one press on ${name} begins the countdown`, async ({ app, page }) => {
    await app.home.open();
    await app.home.quickStart(name).click();
    await expect(app.run.countdown).toHaveText('5');
    await expect(page).toHaveURL('/run');
  });

test('the pace of the others is one press away', async ({ app, page }) => {
  await app.home.open();
  await app.home.openChange();
  await page.getByRole('radio', { name: 'Walk' }).check();
  await app.home.startChosen();
  await expect(app.run.countdown).toHaveText('5');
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
    await app.home.race('Jog', 8);
    await expect(app.home.problem).toContainText('The run did not open. Press start again.');
    await page.unroute('**/chunk-*.js');
    await app.home.race('Jog', 8);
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
  await expect(app.run.place).toBeHidden();
  await expect(page.getByTestId('distance-run')).toHaveText(/^0\.0\d$/);
});
