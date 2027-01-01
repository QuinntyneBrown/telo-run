// Acceptance Test
// Traces to: L2-032, L2-033, L2-034, L2-094
// Description: the countdown, the hold and the end of a race
import { expect, test } from '../../support/test';

test('a large countdown can be cancelled', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  for (const digit of ['5', '4', '3']) {
    await expect(app.run.countdown).toHaveText(digit);
    const size = await app.run.countdown.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(size).toBeGreaterThanOrEqual(96);
    await expect(app.run.message).toHaveText(digit);
    await clock.run({ seconds: 1 });
  }
  await app.run.cancel();
  await expect(app.home.heading).toBeVisible();
});

test('the countdown leaves the speed open', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  await expect(app.run.instruction).toHaveText('Bring the belt up to 8.0 km/h at the console');
  await clock.run({ seconds: 1 });
  await app.run.speed.step('+0.5');
  await expect(app.run.instruction).toHaveText('Bring the belt up to 8.5 km/h at the console');
});

test('pause holds everything, and waits for the runner', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1, seconds: 5 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
  const place = await app.run.place.innerText();
  const marks = await app.run.course.everyone.allInnerTexts();
  await app.run.pause();
  await expect(app.run.message).toHaveText('Paused. Stop the belt at the console.');
  await clock.run({ minutes: 120 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
  await expect(app.run.place).toHaveText(place);
  expect(await app.run.course.everyone.allInnerTexts()).toEqual(marks);
  await expect(app.run.resumeButton).toBeInViewport();
  await expect(app.run.endButton).toBeInViewport();
});

test('resume counts down and goes on, and a pause in between holds again', async ({
  app,
  clock,
}) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1, seconds: 5 });
  await app.run.pause();
  await app.run.resume();
  await expect(app.run.countdown).toHaveText('5');
  await clock.run({ seconds: 2 });
  await expect(app.run.countdown).toHaveText('3');
  await app.run.pause();
  await clock.run({ minutes: 1 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
  await app.run.resume();
  await expect(app.run.countdown).toHaveText('5');
  await clock.run({ seconds: 41 });
  await expect(app.run.distanceLeft).toHaveText('4.73');
});

test('an unfinished race has no place, and its times are apart', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 12, seconds: 5 });
  await app.run.pause();
  await clock.run({ minutes: 2 });
  await app.run.end('No, go back');
  await expect(app.run.question).toBeHidden();
  await expect(app.run.resumeButton).toBeVisible();
  await app.run.end('Yes, end run');
  await expect(app.run.result).toHaveText('You ran 2.00 km of 5 km');
  await expect(app.run.place).toBeHidden();
  await app.run.openDetails();
  await expect(app.run.details).toContainText('Running time 12:00');
  await expect(app.run.details).toContainText('Paused 2:00');
  await expect(app.run.details).toContainText('Average pace 6:00 /km');
  await app.run.done();
  await expect(app.home.heading).toBeVisible();
});

test.describe('with the browser’s own clock', () => {
  test.use({ clockMode: 'real' });

  test('the run starts by itself after the countdown', async ({ app }) => {
    await app.home.open();
    await app.home.quickStart('Run 10').click();
    await expect(app.run.countdown).toHaveText('5');
    await expect(app.run.pauseButton).toBeVisible({ timeout: 10_000 });
    await expect(app.run.distanceLeft).toHaveText('4.99');
  });
});
