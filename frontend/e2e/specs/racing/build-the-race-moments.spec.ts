// Acceptance Test
// Traces to: L2-045, L2-046, L2-047
// Description: a moving start, and a finish that is the result
import { expect, test, type App } from '../../support/test';
import type { TestClock } from '../../support/test-hooks';

test('everyone crosses the line together at zero', async ({ app, clock }) => {
  await app.home.open();
  await app.home.race('Jog', 8);
  await expect(app.run.countdown).toHaveText('5');
  await clock.run({ seconds: 2 });
  await expect(app.run.countdown).toHaveText('3');
  await expect(
    app.run.course.everyone.filter({ hasText: /, [1-9]\d* m before the line$/ }),
  ).toHaveCount(8);
  await clock.run({ seconds: 3 });
  await expect(app.run.course.everyone.filter({ hasText: /, on the line$/ })).toHaveCount(8);
  await clock.run({ seconds: 1 });
  await expect(app.run.course.everyone.filter({ hasText: /, [1-9]\d* m$/ })).toHaveCount(8);
});

test('the finish is the result, exact to a tenth, and stays', async ({ app, clock }) => {
  await app.home.open();
  await app.home.race('Jog', 11);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 30 });
  await expect(app.run.finishTime).toHaveText('27:16.4');
  await expect(app.run.result).toHaveText('1st of 8');
  await expect(app.run.message).toHaveText('Keep walking for a while to cool down.');
  await clock.run({ minutes: 1 });
  await expect(app.run.finishTime).toHaveText('27:16.4');
});

test('later runners get projected times', async ({ app, clock }) => {
  await app.home.open();
  await app.home.race('Jog', 8);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 40 });
  await expect(app.run.finishTime).toHaveText('37:30.0');
  await expect(app.run.result).toHaveText('6th of 8');
  await app.run.openDetails();
  await expect(app.run.details.getByRole('row')).toHaveCount(9);
  await expect(app.run.details.getByRole('row', { name: /projected/ })).toHaveCount(2);
  await expect(app.run.details).toContainText('Calories —');
});

test('run again starts the same race at once', async ({ app, clock }) => {
  await app.home.open();
  await app.home.race('Run', 10);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 35 });
  await expect(app.run.finishTime).toHaveText('30:00.0');
  await app.run.runAgain();
  await expect(app.run.countdown).toHaveText('5');
  await clock.run({ minutes: 1, seconds: 5 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
});

/** What shows at each half second of the race from now on. */
async function watch(app: App, clock: TestClock, seconds: number) {
  const seen: { at: number; message: string; split: string }[] = [];
  for (let at = 0; at < seconds; at += 0.5) {
    await clock.run({ seconds: 0.5 });
    const split = (await app.run.split.count()) ? await app.run.split.innerText() : '';
    seen.push({ at, message: await app.run.message.innerText(), split });
  }
  return seen;
}

// Traces to: L2-045, L2-115
test('whoever you pass is named for three seconds, and so is whoever passes you', async ({
  app,
  clock,
  legs,
}) => {
  test.setTimeout(60_000);
  await app.home.open();
  await app.home.race('Jog', 5);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 2 });
  await expect(app.run.place).toHaveText('8th of 8');
  // Faster: each runner ahead is caught, passed and named.
  await legs.goAt(16);
  const caught = await watch(app, clock, 120);
  const passes = caught.filter(({ message }) => message.startsWith('You passed '));
  expect(passes.length).toBeGreaterThanOrEqual(6);
  const first = passes.filter(({ message }) => message === passes[0]!.message);
  expect(first.length * 0.5).toBe(3);
  expect(Number.parseInt(await app.run.place.innerText())).toBeLessThan(8);
  // Slower: they come back.
  await legs.goAt(3);
  const dropped = await watch(app, clock, 120);
  expect(dropped.some(({ message }) => / passed you$/.test(message))).toBe(true);
  expect(dropped.some(({ message }) => message.startsWith('You passed'))).toBe(false);
});

test('messages come one at a time, five seconds apart, and are kind', async ({ app, clock }) => {
  test.setTimeout(90_000);
  await app.home.open();
  await app.home.race('Jog', 9);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 5 });
  const seen = await watch(app, clock, 180);
  let quiet = 5;
  let before = '';
  for (const { message, split } of seen) {
    expect(message && split, 'two at once').toBe('');
    const now = message || split;
    if (now && now !== before) expect(quiet, now).toBeGreaterThanOrEqual(5);
    quiet = now ? 0 : quiet + 0.5;
    before = now;
    expect(now).toMatch(/^$|^You passed \S+$|^\S+ passed you$|^Final stretch$|Km \d/);
  }
});

test('the last 400 m are marked, and each kilometre gives its time', async ({ app, clock }) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('5 km');
  await app.raceSetup.startAt('10');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 6, seconds: 7 });
  await expect(app.run.split).toHaveText(/^6:00\s*Km 1$/);
  await expect(app.run.gap).toBeHidden();
  await clock.run({ seconds: 6 });
  await expect(app.run.split).toBeHidden();
  await expect(app.run.gap).toBeVisible();
  await clock.run({ minutes: 21, seconds: 24 });
  await expect(app.run.message).not.toHaveText('Final stretch');
  await clock.run({ seconds: 6 });
  await expect(app.run.message).toHaveText('Final stretch');
});

test('a rival who stays within 3 seconds for 10 seconds is marked', async ({
  app,
  clock,
  legs,
}) => {
  await app.home.open();
  await app.home.race('Jog', 5);
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  let held = 0;
  let marked = 0;
  // Catch the last runner, then stay just behind them.
  for (let second = 0; second < 150 && marked < 3; second++) {
    const gap = Number.parseFloat(await app.run.gap.innerText());
    await legs.goAt(gap > 2 ? 14 : 4);
    held = gap <= 3 ? held + 1 : 0;
    const close = /stat--close/.test((await app.run.gap.getAttribute('class')) ?? '');
    if (held < 10) expect(close, `after ${held} seconds`).toBe(false);
    if (held > 12) expect(close, `after ${held} seconds`).toBe(true);
    if (close) marked++;
    await clock.run({ seconds: 1 });
  }
  expect(marked).toBe(3);
  await legs.goAt(1);
  await clock.run({ seconds: 15 });
  await expect(app.run.gap).not.toHaveClass(/stat--close/);
});
