// Acceptance Test
// Traces to: L2-108, L2-002
// Description: the built app opens, and an unknown address leads back to Home
import { expect, test } from '../../support/test';

test('the app opens at its address', async ({ app }) => {
  await app.home.open();
  await expect(app.home.heading).toBeVisible();
});

test('an address that does not exist says so and leads Home', async ({ app }) => {
  await app.notFound.open('/no/such/page');
  await expect(app.notFound.heading).toBeVisible();
  await app.notFound.goHome();
  await expect(app.home.heading).toBeVisible();
});
