// Acceptance Test
// Traces to: L2-071, L2-072, L2-073
// Description: YouTube is asked for nothing until the runner accepts, and a failure says what happened
import { fakeYouTube } from '../../support/fake-youtube';
import { expect, test } from '../../support/test';

test('nothing is loaded before the runner accepts', async ({ app, page }) => {
  const asked = await fakeYouTube(page);
  await app.music.open();
  await app.music.play('Default video');
  await expect(app.music.consent).toContainText('YouTube receives data');
  await app.music.decline();
  await expect(app.music.player).toHaveCount(0);
  expect(asked).toEqual([]);
});

test('after accepting, one player from the privacy host plays, pauses and skips', async ({
  app,
  page,
}) => {
  await fakeYouTube(page);
  await app.music.open();
  await app.music.play('Default video');
  await app.music.accept();
  await expect(app.music.bar).toContainText('Playing Default video');
  await expect(app.music.player).toHaveAttribute('data-host', 'https://www.youtube-nocookie.com');
  await app.music.control('Pause');
  await expect(app.music.bar).toContainText('Paused');
  await app.music.control('Resume');
  await app.music.control('Next');
  await expect(app.music.bar).toContainText('Playing Video 2');
  await expect(app.music.player).toHaveCount(1);
  await app.music.control('Stop music');
  await expect(app.music.player).toHaveCount(0);
  // The choice is remembered.
  await app.music.reload();
  await app.music.play('Video 2');
  await expect(app.music.consent).toBeHidden();
  await expect(app.music.bar).toContainText('Playing Video 2');
});

test('a video its owner does not allow is marked and the next one plays', async ({ app, page }) => {
  await fakeYouTube(page);
  await app.music.open();
  await app.music.addLink('youtu.be/gone1234567', 'Locked');
  await app.music.play('Locked');
  await app.music.accept();
  await expect(app.music.bar).toContainText('Playing Default video');
  await expect(app.music.bar).toContainText('Locked is unavailable');
  await expect(app.music.entries.last()).toContainText('Unavailable');
});

test('a blocked player is said, and can be tried again', async ({ app, page, expectedErrors }) => {
  expectedErrors.push(/ERR_FAILED/);
  await fakeYouTube(page, true);
  await app.music.open();
  await app.music.play('Default video');
  await app.music.accept();
  await expect(app.music.bar).toContainText('YouTube cannot be reached. Your run is not affected.');
  await page.unrouteAll();
  await fakeYouTube(page);
  await app.music.control('Try again');
  await expect(app.music.bar).toContainText('Playing Default video');
});
