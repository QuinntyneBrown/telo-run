// Acceptance Test
// Traces to: L2-095
// Description: a run keeps the screen lit, lets it sleep after its end or a long pause, and says when it cannot
import type { Page } from '@playwright/test';
import { expect, test } from '../../support/test';

// A stand-in for the browser's wake lock, which counts whether the screen is held.
const wakeLock = (page: Page, works: boolean) =>
  page.addInitScript((works) => {
    const page = window as unknown as { held: number };
    page.held = 0;
    Object.defineProperty(navigator, 'wakeLock', {
      value: {
        request: async () => {
          if (!works) throw new Error('refused');
          page.held += 1;
          return { release: async () => void (page.held -= 1), addEventListener: () => undefined };
        },
      },
    });
  }, works);

const held = (page: Page) => () =>
  page.evaluate(() => (window as unknown as { held: number }).held);
const advice = 'This device may turn the screen off';

test('a long pause lets the screen sleep, and running again keeps it lit', async ({
  app,
  clock,
  page,
}) => {
  await wakeLock(page, true);
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  await expect.poll(held(page)).toBe(1);
  await page.getByRole('button', { name: 'Pause run' }).click();
  await clock.run({ minutes: 9 });
  await expect.poll(held(page)).toBe(1);
  await clock.run({ minutes: 2 });
  await expect.poll(held(page)).toBe(0);
  await page.getByRole('button', { name: 'Resume run' }).click();
  await clock.run({ seconds: 10 });
  await expect.poll(held(page)).toBe(1);
  await expect(page.getByText(advice)).toBeHidden();
  await clock.run({ minutes: 31 });
  await expect(app.run.finishTime).toBeVisible();
  await expect.poll(held(page)).toBe(0);
});

test('a device that refuses gets one piece of advice, and the run goes on', async ({
  app,
  clock,
  page,
}) => {
  await wakeLock(page, false);
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  await expect(page.getByText(advice)).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText(advice)).toBeHidden();
  await expect(page.getByTestId('distance-left')).toHaveText('4.85');
});
