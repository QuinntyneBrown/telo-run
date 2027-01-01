import { expect, mocks, test } from './fixtures.mjs';

const dialogs = mocks.filter((mock) => mock.screen.kind === 'dialog');
const panels = [
  'speed-panel',
  'field-panel',
  'more-panel',
  'music-panel',
  'camera-panel',
  'source-panel',
];
// These wait for an answer or for work to finish, so Escape does nothing in them.
const waiting = [
  'dialogs/recover-run/default',
  'dialogs/recover-run/miles',
  'dialogs/import-data/busy',
  'dialogs/delete-data/busy',
];

for (const { path, screen } of dialogs.filter((mock) => !panels.includes(mock.screen.id))) {
  test(`${path} holds the focus`, async ({ mock, page }) => {
    await mock.open(path);
    await expect(mock.dialog).toHaveCount(1);
    await expect(mock.dialog).toHaveAttribute('aria-modal', 'true');
    await expect(mock.dialog).toHaveAccessibleName(/\S/);
    await expect.poll(() => mock.focusIsInDialog()).toBe(true);

    for (const key of [
      'Tab',
      'Tab',
      'Tab',
      'Tab',
      'Tab',
      'Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
    ]) {
      await page.keyboard.press(key);
      expect(await mock.focusIsInDialog(), `after ${key}`).toBe(true);
    }

    await page.keyboard.press('Escape');
    if (waiting.includes(path)) await mock.expectAt(path);
    else await expect(mock.dialog, `Escape closes ${screen.title}`).toHaveCount(0);
  });
}

for (const { path } of dialogs.filter((mock) => panels.includes(mock.screen.id))) {
  test(`${path} lets the run go on`, async ({ mock, page }) => {
    await mock.open(path);
    await expect(mock.dialog).toHaveCount(0);
    await expect(mock.panel).toBeVisible();
    await expect(mock.panel).toHaveAttribute('aria-label', /\S/);
    await expect(mock.panel.locator(':focus')).toHaveText('Close');
    const open = await mock.panels.count();
    await page.keyboard.press('Escape');
    await expect(mock.page).not.toHaveURL(new RegExp(path.replace(/[+]/g, '(\\+|%2B)')));
    // Calories open inside More, so Escape goes back to More and no further.
    await expect(mock.panels).toHaveCount(open - 1);
  });
}

test('closing a dialog gives the focus back to the button that opened it', async ({
  mock,
  page,
}) => {
  await mock.open('pages/results/details');
  await mock.button('Does your console show another distance?').click();
  await expect(mock.dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await mock.expectAt('pages/results/details');
  await expect(mock.button('Does your console show another distance?')).toBeFocused();
});

test('a destructive question starts on the safe answer', async ({ mock }) => {
  await mock.open('dialogs/end-run/default');
  await expect(mock.button('Keep running')).toBeFocused();
  await mock.open('dialogs/delete-data/confirm');
  await expect(mock.button('Keep my data')).toBeFocused();
});

test('a wrong value is named, explained and given back', async ({ mock }) => {
  await mock.open('dialogs/add-weight/invalid');
  const field = mock.dialog.locator('[aria-invalid="true"]');
  await expect(field).toHaveCount(1);
  await expect(field).not.toHaveValue('');
  await expect(field).toHaveAccessibleDescription(/\d/);
});
