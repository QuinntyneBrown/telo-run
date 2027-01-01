import { expect, test } from './fixtures.mjs';

test('a run goes from one press to its result', async ({ mock, page }) => {
  await mock.open('pages/home/empty');
  await mock.button(/Jog/).click();
  await expect(page).toHaveURL(/\/pages\/countdown\//);
  await mock.open('pages/run/default');
  await mock.button(/Pause/).click();
  await mock.expectAt('pages/run/paused');
  await mock.button(/End/).click();
  await expect(mock.dialog).toBeVisible();
  await mock.dialog.getByRole('button', { name: 'End run' }).click();
  await mock.expectAt('pages/results/not-finished');
  await mock.open('pages/finish/default');
  await mock
    .button(/Details/)
    .or(mock.link(/Details/))
    .first()
    .click();
  await expect(page).toHaveURL(/\/pages\/results\//);
});

test('the menu leads to every place', async ({ mock, page }) => {
  await mock.open('pages/home/default');
  for (const [name, path] of Object.entries({
    Progress: 'progress',
    Music: 'music',
    Band: 'band',
    Settings: 'settings',
    Run: 'home',
  })) {
    await mock.menuLink(name).click();
    await expect(page).toHaveURL(new RegExp(`/pages/${path}/`));
    await expect(mock.menuLink(name)).toHaveAttribute('aria-current', 'page');
  }
});

test('the theme chosen in the mock bar stays from page to page', async ({ mock }) => {
  await mock.open('pages/home/default', { chrome: true });
  await mock.expectTheme('light');
  await mock.openStatesList();
  await mock.bar.getByRole('button', { name: 'Show at night' }).click();
  await mock.expectTheme('dark');
  await mock.menuLink('Progress').click();
  await mock.expectAt('pages/progress/default');
  await mock.expectTheme('dark');
});

test('the theme follows the device until one is chosen', async ({ mock, page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await mock.open('pages/settings/app');
  await mock.expectTheme('dark');
  await mock.app.getByRole('radio', { name: 'Day' }).check({ force: true });
  await mock.expectTheme('light');
});

test('the mock bar lists the other states, and can be hidden', async ({ mock }) => {
  await mock.open('pages/progress/default', { chrome: true });
  await mock.openStatesList();
  await mock.bar.getByRole('link', { name: 'empty', exact: true }).click();
  await mock.expectAt('pages/progress/empty');
  await mock.open('pages/progress/default');
  await expect(mock.bar).toBeHidden();
});

test('with reduced motion the camera stays behind you', async ({ mock, page }) => {
  await mock.open('notifications/run-messages/passed');
  const scene = mock.app.locator('.run__scene');
  const moving = await scene.evaluate((element) => getComputedStyle(element).backgroundImage);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mock.open('notifications/run-messages/passed');
  await expect(scene).toHaveAccessibleName(/^From behind you/);
  expect(await scene.evaluate((element) => getComputedStyle(element).backgroundImage)).not.toBe(
    moving,
  );
});
