// Acceptance Test
// Traces to: L2-114
// Description: everything below the line of a race is the mock's, pixel for pixel, with the app's own numbers
import type { Page } from '@playwright/test';
import { coloursOf, DesignPage, placesOf, wordsOf } from '../../pages/design.page';
import { expect, test } from '../../support/test';
import { TestLegs } from '../../support/test-hooks';

const sizes = [
  [1280, 800],
  [1920, 1080],
  [768, 1024],
  [360, 800],
  [844, 390],
] as const;

/** How many pixels differ below the line. */
async function differing(
  page: Page,
  mock: string,
  theme: 'light' | 'dark' = 'light',
  part = 'section.band',
  missing: readonly string[] = [],
): Promise<string> {
  const band = page.locator(part);
  // No button is under the pointer in the design.
  await page.mouse.move(0, 0);
  const design = await DesignPage.open(page, mock, theme);
  const drawnPart = design.page.locator(part);
  await design.without(missing);
  const field = band.locator('.fieldlist');
  if (await field.count()) await design.order(await coloursOf(field));
  await design.say(await wordsOf(band), drawnPart);
  if (part === 'section.band') await design.place(await placesOf(band));
  // The course picture is compared apart (L2-114 AC5). Here it would show through rounded corners.
  else
    for (const one of [page, design.page])
      await one.addStyleTag({
        content:
          '.run__scene { background: none !important } tr-course-view { display: none }' +
          // Nor does the run behind a question.
          (part === '.dialog'
            ? '.run__main { visibility: hidden } .dialog { animation: none }'
            : ''),
      });
  const still = { animations: 'disabled' } as const;
  // Painted whole, once: a browser that repaints only the digits that changed smooths their edges differently.
  for (const one of [band, drawnPart])
    await one.evaluate(async (element: HTMLElement) => {
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      element.style.visibility = 'hidden';
      await frame();
      await frame();
      element.style.visibility = '';
      await frame();
    });
  const [app, drawn] = [await band.screenshot(still), await drawnPart.screenshot(still)];
  await design.close();
  return page.evaluate(
    async (pictures) => {
      const [a, b] = await Promise.all(
        pictures.map(async (picture) => {
          const bytes = Uint8Array.from(atob(picture), (char) => char.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height);
        }),
      );
      if (a!.width !== b!.width || a!.height !== b!.height)
        return `app ${a!.width} × ${a!.height}, mock ${b!.width} × ${b!.height}`;
      const one = new Uint32Array(a!.data.buffer);
      const two = new Uint32Array(b!.data.buffer);
      const where = [...one.keys()].filter((index) => one[index] !== two[index]);
      const first = where.slice(0, 4).map((at) => `${at % a!.width},${Math.floor(at / a!.width)}`);
      return [`${where.length} differing`, ...first].join(' ');
    },
    [app.toString('base64'), drawn.toString('base64')],
  );
}

for (const [width, height] of sizes)
  test(`the race is the design at ${width} × ${height}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await app.home.open();
    await app.home.race('Jog', 9);
    await expect(app.run.countdown).toBeVisible();
    await expect.soft(app.run.countdown).toHaveText('5');
    expect.soft(await differing(page, 'pages/countdown/default'), 'countdown').toBe('0 differing');
    await clock.run({ minutes: 9 });
    await expect(app.run.pauseButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/default'), 'race').toBe('0 differing');
    await app.run.pause();
    await expect(app.run.resumeButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/paused'), 'paused').toBe('0 differing');
    await app.run.resume();
    await expect(app.run.countdown).toHaveText('5');
    expect.soft(await differing(page, 'pages/countdown/resuming'), 'resuming').toBe('0 differing');
    await clock.run({ minutes: 40 });
    await expect(app.run.finishTime).toBeVisible();
    expect.soft(await differing(page, 'pages/finish/default'), 'finish').toBe('0 differing');
  });

const everywhere = [
  [1280, 800],
  [360, 800],
] as const;

for (const [width, height] of everywhere) {
  const at = `at ${width} × ${height}`;

  test(`the race at night is the design ${at}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: 'dark' });
    await app.home.open();
    await app.home.race('Jog', 9);
    await expect(app.run.countdown).toBeVisible();
    expect.soft(await differing(page, 'pages/countdown/default', 'dark')).toBe('0 differing');
    await clock.run({ minutes: 9 });
    await expect(app.run.pauseButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/default', 'dark')).toBe('0 differing');
    await app.run.pause();
    await expect(app.run.resumeButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/paused', 'dark')).toBe('0 differing');
    await app.run.resume();
    await clock.run({ minutes: 40 });
    await expect(app.run.finishTime).toBeVisible();
    expect.soft(await differing(page, 'pages/finish/default', 'dark')).toBe('0 differing');
  });

  test(`the race in miles is the design ${at}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await app.settings.open();
    await app.settings.choose('Imperial');
    await expect(app.settings.status).toHaveText('Saved.');
    await app.home.open();
    await app.home.race('Jog', 9);
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 9 });
    await expect(page.getByText('Miles left')).toBeVisible();
    expect.soft(await differing(page, 'pages/run/miles')).toBe('0 differing');
    await clock.run({ minutes: 40 });
    await expect(app.run.finishTime).toBeVisible();
    expect.soft(await differing(page, 'pages/finish/miles')).toBe('0 differing');
  });

  test(`a free run is the design ${at}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await app.raceSetup.open();
    await app.raceSetup.choose('Free run');
    await app.raceSetup.startAt('9');
    await expect(app.run.countdown).toBeVisible();
    expect.soft(await differing(page, 'pages/countdown/countdown-free')).toBe('0 differing');
    await clock.run({ minutes: 9 });
    await expect(app.run.pauseButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/free')).toBe('0 differing');
  });

  test(`a run alone, then against itself, is the design ${at}`, async ({ app, clock, page }) => {
    await page.setViewportSize({ width, height });
    await app.raceSetup.open();
    await page.getByRole('checkbox', { name: 'No simulated runners' }).check();
    await app.raceSetup.startAt('8');
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 45 });
    await expect(app.run.finishTime).toBeVisible();
    // The second is faster, so that there is a best to name.
    await new TestLegs(page).goAt(9);
    await app.run.runAgain();
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 9 });
    await expect(app.run.pauseButton).toBeVisible();
    expect.soft(await differing(page, 'pages/run/alone')).toBe('0 differing');
    await app.run.pause();
    await expect(page.getByRole('heading', { name: '5 km on your own, paused' })).toHaveCount(1);
    expect.soft(await differing(page, 'pages/run/alone+paused')).toBe('0 differing');
    await app.run.resume();
    await clock.run({ minutes: 40 });
    await expect(app.run.finishTime).toBeVisible();
    await expect(page.getByText('km run')).toBeVisible();
    expect.soft(await differing(page, 'pages/finish/finish-alone')).toBe('0 differing');

    await app.runs.open();
    await new TestLegs(page).goAt(9);
    await page.getByRole('button', { name: 'Race it' }).first().click();
    await expect(app.run.countdown).toBeVisible();
    expect.soft(await differing(page, 'pages/countdown/countdown-ghost')).toBe('0 differing');
    await clock.run({ minutes: 33 });
    await expect(app.run.distanceLeft).toHaveText('0.06');
    await expect(app.run.gap).toHaveText(/^0\.\d s/);
    // A rival within a second lights the gap up, as in the final stretch.
    expect.soft(await differing(page, 'pages/run/final-stretch')).toBe('0 differing');
  });
}

/** By day at every size, and by night at a large and a small one. */
const looks = [
  ...sizes.map((size) => [...size, 'light'] as const),
  [1280, 800, 'dark'],
  [360, 800, 'dark'],
] as const;

for (const [width, height, theme] of looks)
  test(`messages, a split and the field are the design at ${width} × ${height}, ${theme}`, async ({
    app,
    clock,
    legs,
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: theme });
    await app.home.open();
    await app.home.race('Jog', 5);
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 2 });
    await page.getByRole('button', { name: 'Dismiss' }).click();
    await legs.goAt(16);
    for (let tick = 0; tick < 240 && !(await app.run.message.innerText()); tick++)
      await clock.run({ seconds: 0.5 });
    await expect(app.run.message).toHaveText(/^You passed/);
    const message = '.run__say';
    expect
      .soft(await differing(page, 'notifications/run-messages/passed', theme, message))
      .toBe('0 differing');
    for (let tick = 0; tick < 800 && !(await app.run.split.count()); tick++)
      await clock.run({ seconds: 0.5 });
    await expect(app.run.split).toContainText('Km 1');
    expect.soft(await differing(page, 'pages/run/split', theme), 'split').toBe('0 differing');
    await clock.run({ seconds: 10 });
    await app.run.openField();
    await expect(app.run.standings).toHaveCount(8);
    expect
      .soft(await differing(page, 'dialogs/field-panel/default', theme, 'section.sheet'), 'field')
      .toBe('0 differing');
    await app.run.closeField();
    await app.run.pause();
    expect
      .soft(await differing(page, 'pages/run/paused', theme, message), 'paused message')
      .toBe('0 differing');
  });

for (const [width, height, theme] of looks)
  test(`sources, more, and the end question are the design at ${width} × ${height}, ${theme}`, async ({
    app,
    clock,
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: theme });
    await app.weight.open();
    await app.weight.addWeight('78.4');
    await expect(app.weight.entries).toHaveCount(1);
    await app.home.open();
    await app.home.race('Run', 10);
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 2 });
    const same = async (mock: string, part: string, missing: readonly string[] = []) =>
      expect.soft(await differing(page, mock, theme, part, missing), mock).toBe('0 differing');
    const message = '.run__say';
    await expect(page.locator(message)).toContainText('Your screen may sleep');
    await same('notifications/run-messages/screen-sleep', message, ['Camera: ']);
    await page.getByRole('button', { name: 'Dismiss' }).click();
    await page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = () => {
        IDBObjectStore.prototype.put = put;
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await clock.run({ seconds: 5 });
    await expect(page.locator(message)).toContainText('storage is full');
    await same('notifications/run-messages/danger', message, ['Camera: ']);
    await page.getByRole('button', { name: 'Dismiss' }).click();
    await app.run.ask(app.run.pace);
    await same('dialogs/source-panel/default', '.ask', ['Camera: ']);
    await app.run.ask(app.run.heartRate);
    await expect(app.run.source).toContainText('Heart rate');
    await same('dialogs/source-panel/heart', '.ask', ['Camera: ']);
    await app.run.openMore();
    await same('dialogs/more-panel/default', '.sheet', ['Course map', 'Climbed on course']);
    await app.run.more.getByRole('button', { name: 'End run' }).click();
    await expect(app.run.question).toBeVisible();
    // Open in issue 179: on a sideways phone, the edges of the two questions' icon and buttons are smoothed differently.
    if (height > 390) await same('dialogs/end-run/default', '.dialog');
    await app.run.question.getByRole('button', { name: 'End run' }).click();
    await expect(app.run.question).toBeHidden();

    await app.raceSetup.open();
    await app.raceSetup.startAt('10');
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ seconds: 40 });
    await app.run.pause();
    await app.run.end('End run');
    await expect(page.getByRole('dialog', { name: 'Keep this short run?' })).toBeVisible();
    if (height > 390) await same('dialogs/end-run/end-short', '.dialog');
  });

test.describe('without a band', () => {
  test.use({ motion: 'band' });

  for (const [width, height, theme] of looks)
    test(`its messages are the design at ${width} × ${height}, ${theme}`, async ({
      app,
      band,
      clock,
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await app.band.open();
      await app.band.useSimulatedBand();
      await clock.run({ seconds: 2 });
      await app.band.goHome();
      await app.home.race('Run', 10);
      await expect(app.run.countdown).toBeVisible();
      await clock.run({ seconds: 20 });
      await page.getByRole('button', { name: 'Dismiss' }).click();
      const same = async (mock: string) =>
        expect
          .soft(
            await differing(page, `notifications/run-messages/${mock}`, theme, '.run__say', [
              'Camera: ',
            ]),
            mock,
          )
          .toBe('0 differing');
      await expect(app.run.message).toContainText('standing still');
      await same('info');
      await band.dropOut();
      await clock.run({ seconds: 30 });
      await expect(app.run.alert).toContainText('No signal from your band');
      await same('band-lost');
      await app.run.alert.getByRole('button', { name: 'Stop trying' }).click();
      await expect(app.run.alert).toContainText('No band, so you are not moving');
      await same('no-band');
    });
});
