// Acceptance Test
// Traces to: L2-104
// Description: the course follows the device's wish for less motion, and a setting overrides it and is kept
import { expect, test } from '../../support/test';

const start = async (app: Parameters<Parameters<typeof test>[2]>[0]['app']) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
};

test('a device that asks for less motion gets a steady course', async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(app);
  await expect(page.getByTestId('course-scene')).toHaveAttribute('data-motion', 'reduced');
});

for (const [choice, device, motion] of [
  ['Reduced', 'no-preference', 'reduced'],
  ['Full', 'reduce', 'full'],
] as const)
  test(`${choice} motion is chosen in settings, whatever the device says`, async ({
    app,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: device });
    await app.settings.open();
    await page.getByRole('radio', { name: choice }).check();
    await expect(page.getByRole('status')).toHaveText('Saved.');
    await page.reload();
    await expect(page.getByRole('radio', { name: choice })).toBeChecked();
    await start(app);
    await expect(page.getByTestId('course-scene')).toHaveAttribute('data-motion', motion);
  });
