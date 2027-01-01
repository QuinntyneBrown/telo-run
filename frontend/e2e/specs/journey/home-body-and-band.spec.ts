// Acceptance Test
// Traces to: L2-002, L2-077
// Description: Home states the band and offers body details, and hidden weight shows nowhere until wanted
import { expect, test } from '../../support/test';

test('Home states the band and offers height and weight once', async ({ app, page }) => {
  await app.home.open();
  await expect(page.getByRole('main')).toContainText('Band not connected');
  await page.getByRole('link', { name: 'Add height and weight' }).click();
  await expect(page).toHaveURL('/settings');
});

test('hidden weight shows no weight, goal or change until shown again', async ({ app, page }) => {
  await page.goto('/weight');
  await page.getByRole('textbox', { name: 'Weight in kg' }).fill('82');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('list', { name: 'Weights' })).toContainText('82.0 kg');
  await page.getByRole('button', { name: 'Hide weight' }).click();
  await expect(page.getByRole('main')).not.toContainText('82.0');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Show weight' })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText('82.0');
  await page.getByRole('button', { name: 'Show weight' }).click();
  await expect(page.getByRole('list', { name: 'Weights' })).toContainText('82.0 kg');
  await app.home.open();
  await expect(page.getByRole('link', { name: 'Add height and weight' })).toBeHidden();
});
