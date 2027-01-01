// Acceptance Test
// Traces to: L2-112
// Description: the approved colours and typeface show, by day or night as the device or the runner chooses
import { expect, test } from '../../support/test';

const ground = 'rgb(255, 255, 255)';
const night = 'rgb(12, 31, 36)';

test('follows the device, and keeps a fixed choice', async ({ app, page }) => {
  const body = page.locator('body');
  await page.emulateMedia({ colorScheme: 'light' });
  await app.home.open();
  await expect(body).toHaveCSS('background-color', ground);
  // The typeface is the app's own file, and it loads.
  const faces = await page.evaluate(
    async () => (await document.fonts.load('16px "Archivo Variable"')).length,
  );
  expect(faces).toBeGreaterThan(0);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(body).toHaveCSS('background-color', night);
  await app.settings.open();
  await page.getByRole('radio', { name: 'Day' }).check();
  await expect(body).toHaveCSS('background-color', ground);
  await app.home.open();
  await expect(body).toHaveCSS('background-color', ground);
  await expect(page.getByRole('img', { name: 'Telo Run' })).toBeVisible();
});
