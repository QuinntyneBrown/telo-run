import { expect, mocks, test } from './fixtures.mjs';

const notices = mocks.filter((mock) => mock.screen.kind === 'notification');

test('every message is announced, and a failure is announced at once', async ({ mock }) => {
  for (const { path, state } of notices) {
    await mock.open(path);
    const live = mock.app.locator('[role="status"], [role="alert"]').filter({ hasText: /\S/ });
    expect.soft(await live.count(), `${path} has a live message`).toBeGreaterThan(0);
    if (state.split('+').at(-1) === 'danger') {
      expect
        .soft(
          await mock.app.getByRole('alert').filter({ hasText: /\S/ }).count(),
          `${path} is an alert`,
        )
        .toBeGreaterThan(0);
    }
  }
});

test('a message never takes the focus', async ({ mock }) => {
  for (const { path } of notices) {
    await mock.open(path);
    expect.soft(await mock.toasts.locator(':focus').count(), path).toBe(0);
  }
});

test('a notice is dismissed with the keyboard', async ({ mock, page }) => {
  await mock.open('notifications/runs-messages/success');
  await mock.toasts.getByRole('button', { name: 'Dismiss' }).focus();
  await page.keyboard.press('Enter');
  await mock.expectAt('pages/runs/default');
  await expect(mock.toasts).toHaveCount(0);
});

for (const path of ['runs-messages/success', 'weight-messages/deleted', 'music-messages/removed']) {
  test(`${path} offers Undo, which brings it back`, async ({ mock }) => {
    await mock.open(`notifications/${path}`);
    await mock.toasts.getByRole('button', { name: 'Undo' }).click();
    await expect(mock.toasts).toHaveCount(0);
    await expect(mock.page).toHaveURL(new RegExp(`/pages/${path.split('-')[0]}/`));
  });
}
