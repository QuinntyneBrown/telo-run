// Acceptance Test
// Traces to: L2-069, L2-070
// Description: the runner builds a playlist from YouTube links, and nothing leaves the device
import { expect, test } from '../../support/test';

const names = [/Default video/, /Video 2/];

test('a new runner has the two first entries', async ({ app }) => {
  await app.music.open();
  await expect(app.music.heading).toBeVisible();
  await expect(app.music.entries).toHaveText(names);
});

test('a link is added at the end and stays after a reload', async ({ app }) => {
  await app.music.open();
  await app.music.addLink('youtu.be/dQw4w9WgXcQ?t=3');
  await expect(app.music.entries).toHaveText([...names, /Video 3/]);
  await app.music.reload();
  await expect(app.music.entries).toHaveCount(3);
});

test('a link to something else is refused and stays typed, and a repeat is said', async ({
  app,
}) => {
  await app.music.open();
  await app.music.addLink('https://example.com/watch?v=dQw4w9WgXcQ');
  await expect(app.music.problem).toContainText('Use a link to one YouTube video');
  await expect(app.music.link).toHaveValue('https://example.com/watch?v=dQw4w9WgXcQ');
  await app.music.addLink('https://www.youtube.com/watch?v=xfgZRgPkoME');
  await expect(app.music.status).toHaveText('“Default video” is already in the list.');
  await expect(app.music.entries).toHaveCount(2);
});

test('entries are renamed and reordered by button and by drag', async ({ app }) => {
  await app.music.open();
  await app.music.press('Rename', 'Video 2');
  await app.music.renameTo('Hills');
  await app.music.press('Move up', 'Hills');
  await expect(app.music.entries).toHaveText([/Hills/, /Default video/]);
  await app.music.drag(0, 1);
  await expect(app.music.entries).toHaveText([/Default video/, /Hills/]);
  await app.music.reload();
  await expect(app.music.entries).toHaveText([/Default video/, /Hills/]);
});

test('a removal can be undone, and an empty list offers the first two back', async ({ app }) => {
  await app.music.open();
  await app.music.press('Remove', 'Video 2');
  await app.music.undo();
  await expect(app.music.entries).toHaveText(names);
  await app.music.press('Remove', 'Video 2');
  await app.music.press('Remove', 'Default video');
  await expect(app.music.empty).toBeVisible();
  await app.music.restore.click();
  await expect(app.music.entries).toHaveText(names);
});
