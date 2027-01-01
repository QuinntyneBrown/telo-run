// Acceptance Test
// Traces to: L2-071
// Description: an entry and the repeat mode are chosen from the run screen, and the run goes on
import { fakeYouTube } from '../../support/fake-youtube';
import { expect, test } from '../../support/test';

test('an entry is two presses from the run screen, and the run is not paused', async ({
  app,
  clock,
  page,
}) => {
  await fakeYouTube(page);
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 10 });
  await page.getByRole('button', { name: 'Music', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Music', exact: true });
  await expect(panel.getByRole('radio', { name: 'Repeat all' })).toBeChecked();
  await panel.getByRole('radio', { name: 'Repeat one' }).check();
  await panel.getByRole('button', { name: 'Play Video 2' }).click();
  await app.music.accept();
  await expect(app.music.bar).toContainText('Playing Video 2');
  await expect(page.getByRole('button', { name: 'Pause run' })).toBeVisible();
  await panel.getByRole('button', { name: 'Close music' }).click();
  await expect(panel).toBeHidden();
});

// Traces to: L2-100
test('M opens the music controls during a run', async ({ app, clock, page }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 10 });
  await page.keyboard.press('m');
  await expect(page.getByRole('region', { name: 'Music', exact: true })).toBeVisible();
  await page.keyboard.press('m');
  await expect(page.getByRole('region', { name: 'Music', exact: true })).toBeHidden();
});
