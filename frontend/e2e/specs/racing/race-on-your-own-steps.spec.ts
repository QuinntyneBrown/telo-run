// Acceptance Test
// Traces to: L2-115, L2-043, L2-046, L2-047
// Description: a real race: the runner's own steps move them, others pull away from a slow one, and a fast one passes
import type { Page } from '@playwright/test';
import type { App } from '../../support/test';
import { fakeBluetooth } from '../../support/fake-bluetooth';
import { expect, test } from '../../support/test';
import type { TestClock } from '../../support/test-hooks';

const gapText = (app: App) => app.run.gap.innerText();
const metresLeft = async (app: App) => Number(await app.run.distanceLeft.innerText()) * 1000;
const placeNow = async (app: App) => parseInt(await app.run.place.innerText(), 10);

test.describe('by the steps a band counts', () => {
  test.use({ motion: 'band' });

  async function start(app: App, clock: TestClock): Promise<void> {
    await app.band.open();
    await app.band.useSimulatedBand();
    await clock.run({ seconds: 2 });
    await expect(app.band.state).toContainText('connected');
    await app.band.goHome();
    await app.home.quickStart('Jog').click();
    await expect(app.run.countdown).toHaveText('5');
    await clock.run({ seconds: 5 });
  }

  test('from the start to the finish: dropped, catching, passing, stopping', async ({
    app,
    clock,
    legs,
  }) => {
    await start(app, clock);

    // Everyone else goes at zero. A runner who stands still stays on the line.
    await clock.run({ seconds: 30 });
    await expect(app.run.place).toHaveText('8th of 8');
    await expect(app.run.distanceLeft).toHaveText('5.00');
    await expect(app.run.message).toContainText('standing still');
    const near = parseFloat(await gapText(app));
    await clock.run({ seconds: 20 });
    expect(parseFloat(await gapText(app))).toBeGreaterThan(near + 15);

    // Running faster than all of them, they are caught and passed one after another.
    await legs.stepAt(10);
    await clock.run({ minutes: 6 });
    const midway = await placeNow(app);
    expect(midway).toBeLessThan(8);
    await clock.run({ minutes: 12 });
    expect(await placeNow(app)).toBeLessThan(midway);

    // Stopping gives places away again, and not one metre is run.
    await legs.stepAt(0);
    await clock.run({ seconds: 15 });
    const left = await metresLeft(app);
    const before = await placeNow(app);
    await clock.run({ minutes: 3 });
    expect(await metresLeft(app)).toBe(left);
    expect(await placeNow(app)).toBeGreaterThan(before);

    await legs.stepAt(10);
    await clock.run({ minutes: 25 });
    await expect(app.run.finishTime).toBeVisible();
    await expect(app.run.result).toContainText('of 8');
  });

  test('a lost band stops you, and you can give up on it', async ({ app, band, clock, legs }) => {
    await start(app, clock);
    await legs.stepAt(10);
    await clock.run({ minutes: 1 });
    await app.run.openMore();
    await expect(app.run.more).toContainText(/Steps\s*1\d\d\s*simulated/);
    await app.run.closePanel();
    await band.dropOut();
    await clock.run({ seconds: 30 });
    await expect(app.run.alert).toContainText('No signal from your band, so you are not moving.');
    const left = await metresLeft(app);
    await app.run.alert.getByRole('button', { name: 'Stop trying' }).click();
    await expect(app.run.alert).toContainText('No band, so you are not moving');
    await clock.run({ seconds: 30 });
    expect(await metresLeft(app)).toBe(left);
    await expect(app.run.alert.getByRole('button', { name: 'Connect' })).toBeVisible();
  });

  test('a band that was given up on can be connected again in the race', async ({
    app,
    band,
    clock,
    page,
  }) => {
    await fakeBluetooth(page, 'band');
    await start(app, clock);
    await band.dropOut();
    await clock.run({ seconds: 30 });
    await app.run.alert.getByRole('button', { name: 'Stop trying' }).click();
    await app.run.alert.getByRole('button', { name: 'Connect' }).click();
    await expect(app.run.alert).toBeHidden();
    await expect(app.run.message).toContainText('standing still');
    await expect(app.run.pauseButton).toBeVisible();
  });

  test('distance is the steps times the stride', async ({ app, clock, legs }) => {
    await start(app, clock);
    await legs.stepAt(5);
    await clock.run({ minutes: 10 });
    // 112 steps a minute of 0.75 m for 10 minutes are 840 m.
    const ran = 5000 - (await metresLeft(app));
    expect(ran).toBeGreaterThan(800);
    expect(ran).toBeLessThan(860);
  });

  test('a stride set in settings changes the speed', async ({ app, clock, legs, page }) => {
    await app.settings.open();
    await page.getByRole('textbox', { name: 'Walking, in cm' }).fill('90');
    await page.getByRole('button', { name: 'Save stride' }).click();
    await expect(app.settings.status).toHaveText('Saved.');
    await app.band.open();
    await app.band.useSimulatedBand();
    await clock.run({ seconds: 2 });
    await legs.stepAt(5);
    await clock.run({ seconds: 40 });
    // 112 steps of 0.9 m a minute.
    await expect(page.getByTestId('speed')).toContainText(/^6\.[01] km\/h, estimated/);
  });

  test('without a band there is no race, and Home says why', async ({ app, page }) => {
    await fakeBluetooth(page, 'nothing');
    await app.home.open();
    await app.home.quickStart('Jog').click();
    await expect(app.home.problem).toContainText('Connect your band first');
  });
});

test('slower than the others they pull away, and faster they are passed', async ({
  app,
  clock,
  legs,
}) => {
  await app.home.open();
  await app.home.race('Jog', 8.5);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 2 });
  const level = await placeNow(app);
  await legs.goAt(5);
  await clock.run({ minutes: 2 });
  await expect(app.run.place).toHaveText('8th of 8');
  const gap = parseFloat(await gapText(app));
  await clock.run({ minutes: 1 });
  expect(parseFloat(await gapText(app))).toBeGreaterThan(gap);
  await legs.goAt(13);
  await clock.run({ minutes: 6 });
  expect(await placeNow(app)).toBeLessThan(level);
});

const words = (page: Page) => page.getByRole('main').innerText();

test('no screen of a race has a treadmill setting or speaks of one', async ({
  app,
  clock,
  page,
}) => {
  const never = /treadmill|belt|console|incline|km\/h|mph/i;
  await app.home.open();
  await app.home.openChange();
  await expect(page.getByRole('radio', { name: 'Jog' })).toBeVisible();
  // The safety note says only that the app is not connected to one.
  expect((await words(page)).replace(await app.home.safety.innerText(), '')).not.toMatch(never);
  await page.getByRole('button', { name: 'Close' }).click();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  expect(await words(page)).not.toMatch(never);
  await clock.run({ minutes: 1 });
  expect(await words(page)).not.toMatch(never);
  await app.run.pause();
  await expect(app.run.resumeButton).toBeVisible();
  expect(await words(page)).not.toMatch(never);
  await app.run.resume();
  await clock.run({ minutes: 40 });
  await app.run.openDetails();
  expect(await words(page)).not.toMatch(never);
});
