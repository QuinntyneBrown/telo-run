// Acceptance Test
// Traces to: L2-096
// Description: the course downloads in the background and settings say when it is ready offline
import { expect, test } from '../../support/test';

test.use({ serviceWorkers: 'allow' });

test('the course downloads by itself, and settings say ready offline', async ({ app, page }) => {
  await app.settings.open();
  await expect(page.getByText('Ready offline')).toBeVisible({ timeout: 60_000 });
  expect(
    await page.evaluate(() => caches.match('/assets/world/place/place.json').then(Boolean)),
  ).toBe(true);
});

test('a device saving data downloads the course only when asked', async ({ app, page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } }),
  );
  await app.settings.open();
  await expect(page.getByText(/^Course files: \d+ of \d+ on this device\.$/)).toBeVisible({
    timeout: 60_000,
  });
  await page.getByRole('button', { name: 'Download the course' }).click();
  await expect(page.getByText('Ready offline')).toBeVisible({ timeout: 60_000 });
});
