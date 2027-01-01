// Acceptance Test
// Traces to: L2-091, L2-015, L2-021
// Description: privacy is one press from any screen outside a run, and help says what moves the runner
import { expect, test } from '../../support/test';

test('privacy says what is stored, where, what YouTube receives and how to delete', async ({
  app,
}) => {
  await app.home.open();
  await app.information.goToPrivacy();
  await expect(app.information.title).toHaveText('Privacy');
  for (const words of ['weights', 'in this browser', 'YouTube', 'export', 'delete'])
    await expect(app.information.text).toContainText(words);
});

test('help says what moves the runner and how to free the band', async ({ app }) => {
  await app.weight.open();
  await app.information.goToHelp();
  await expect(app.information.title).toHaveText('Help and safety');
  await expect(app.information.text).toContainText('your steps move you');
  await expect(app.information.text).toContainText('FitPro2');
});

test('no links show during a run', async ({ app }) => {
  await app.home.open();
  await expect(app.information.footer).toBeVisible();
  await app.home.race('Jog', 8);
  await expect(app.home.heading).toBeHidden();
  await expect(app.information.footer).toBeHidden();
});
