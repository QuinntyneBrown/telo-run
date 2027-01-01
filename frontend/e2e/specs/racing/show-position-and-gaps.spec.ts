// Acceptance Test
// Traces to: L2-043, L2-044, L2-098
// Description: the place, the gap to the next runner and the whole field
import { expect, test } from '../../support/test';

/** Number, unit, runner and side are separate words, on the screen and for a screen reader. */
const gapWords = /^\d+\.\d s \p{L}+ (ahead|behind)/u;

for (const size of [
  { width: 320, height: 640 },
  { width: 667, height: 375 },
  { width: 1194, height: 834 },
])
  test(`place, gap and controls fit ${size.width} by ${size.height}`, async ({
    app,
    clock,
    page,
  }) => {
    await page.setViewportSize(size);
    await app.home.open();
    await app.home.quickStart('Jog 8').click();
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ minutes: 2, seconds: 5 });
    await expect(app.run.place).toHaveText(/^[1-8](st|nd|rd|th) of 8$/);
    await expect(app.run.gap).toHaveText(gapWords, { useInnerText: true });
    await expect(app.run.gap).toHaveAccessibleName(gapWords);
    for (const part of [app.run.place, app.run.gap, app.run.pace, app.run.distanceLeft])
      await expect(part).toBeInViewport({ ratio: 1 });
    await expect(app.run.pauseButton).toBeInViewport({ ratio: 1 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

test('before there is a gap in seconds, a dash stands apart from the runner', async ({
  app,
  clock,
}) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 5 });
  await expect(app.run.gap).toHaveText(/^— \p{L}+ (ahead|behind)/u);
  await expect(app.run.gap).toHaveAccessibleName(/^— \p{L}+ (ahead|behind)/u);
});

test('the full field opens and closes in one press', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Jog 8').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 2, seconds: 5 });
  await expect(app.run.gap).toHaveText(gapWords);
  await app.run.openField();
  await expect(app.run.standings).toHaveCount(9);
  await expect(app.run.standings.filter({ hasText: 'Simulated' })).toHaveCount(7);
  await expect(app.run.standings.filter({ hasText: 'You' })).toHaveCount(1);
  await expect(app.run.place).toBeVisible();
  await expect(app.run.pauseButton).toBeInViewport({ ratio: 1 });
  await app.run.closeField();
  await expect(app.run.standings).toHaveCount(0);
});

test('everyone moves along the course', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1, seconds: 5 });
  await expect(app.run.course.you).toHaveText('You, 167 m');
  await clock.run({ minutes: 1 });
  await expect(app.run.course.you).toHaveText('You, 333 m');
  await expect(app.run.course.everyone).toHaveCount(8);
});
