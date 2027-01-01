// Acceptance Test
// Traces to: L2-066
// Description: the live course shows behind a run, follows it, and a device that cannot draw it still runs
import { expect, test } from '../../support/test';

// The computer's graphics card where it has one: drawing the course in software takes minutes.
test.use({
  launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] },
});

const start = async (app: Parameters<Parameters<typeof test>[2]>[0]['app']) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
};

test('the course follows the run, and goes when the run ends', async ({ app, clock, page }) => {
  await start(app);
  const scene = page.getByTestId('course-scene');
  await clock.run({ minutes: 1 });
  await expect(scene).toHaveAttribute('data-metres', /^1[0-9]{2}$/);
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect(scene).toHaveCount(0);
});

test('a device that cannot draw it runs on the simple view', async ({ app, clock, page }) => {
  await page.addInitScript(() => {
    (window as unknown as { teloRunTest: { course: string } }).teloRunTest.course = 'none';
  });
  await start(app);
  await clock.run({ minutes: 1 });
  await expect(page.getByTestId('course-scene')).toHaveCount(0);
  await expect(page.getByText('The course cannot be drawn')).toBeVisible();
  await expect(page.getByTestId('distance-left')).toHaveText('4.85');
  await page.getByRole('button', { name: 'Try the course again' }).click();
  await expect(page.getByText('The course cannot be drawn')).toBeVisible();
});

test('the real course draws without an error and names the map makers', async ({ app, page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    (window as unknown as { teloRunTest: { course: string } }).teloRunTest.course = 'real';
  });
  await start(app);
  await expect(page.locator('tr-course-view canvas')).toBeVisible({ timeout: 60_000 });
  await page.getByText('Map credits').click();
  await expect(page.getByText('© swisstopo')).toBeVisible();
});

// Traces to: L2-066
test('a runner who prefers the simple view gets no course', async ({ app, clock, page }) => {
  await app.settings.open();
  await page.getByRole('radio', { name: 'Simple view' }).check();
  await expect(page.getByRole('status')).toHaveText('Saved.');
  await start(app);
  await clock.run({ minutes: 1 });
  await expect(page.getByTestId('distance-left')).toHaveText('4.85');
  await expect(page.getByTestId('course-scene')).toHaveCount(0);
  await expect(page.getByText('The course cannot be drawn')).toBeHidden();
});

// Traces to: L2-032
test('a run starts while the course still loads, and the course joins it', async ({
  app,
  clock,
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as { teloRunTest: { course: string } }).teloRunTest.course = 'slow';
  });
  await start(app);
  await clock.run({ minutes: 1 });
  await expect(page.getByTestId('distance-left')).toHaveText('4.85');
  await expect(page.getByTestId('course-scene')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { courseLoaded: () => void }).courseLoaded());
  await expect(page.getByTestId('course-scene')).toHaveCount(1);
});
