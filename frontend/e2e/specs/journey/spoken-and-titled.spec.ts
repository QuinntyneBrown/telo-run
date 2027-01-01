// Acceptance Test
// Traces to: L2-103
// Description: each screen has its own title, panels take and give back focus, and the run speaks its start
import { expect, test } from '../../support/test';

const titles = [
  ['/', 'Telo Run'],
  ['/band', 'Band · Telo Run'],
  ['/runs', 'Your runs · Telo Run'],
  ['/settings', 'Settings · Telo Run'],
] as const;

test('each screen has its own title', async ({ page }) => {
  for (const [path, title] of titles) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
  }
});

test('the start is spoken, and a panel takes focus and gives it back', async ({
  app,
  clock,
  page,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 6 });
  await expect(page.getByTestId('announcement')).toHaveText('Go.');
  const music = page.getByRole('button', { name: 'Music', exact: true });
  await music.press('Enter');
  await expect(page.getByRole('button', { name: 'Close music' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(music).toBeFocused();
});
