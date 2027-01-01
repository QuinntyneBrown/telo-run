// Acceptance Test
// Traces to: L2-112
// Description: the approved navigation reaches each part in one press, marks where you are, and hides in a run
import { expect, test } from '../../support/test';

test('five tabs reach each part, and progress has its own three', async ({ app, page }) => {
  await app.home.open();
  const main = page.getByRole('navigation', { name: 'Main' });
  await expect(main.getByRole('link')).toHaveText(['Run', 'Progress', 'Music', 'Band', 'Settings']);
  await expect(main.getByRole('link', { name: 'Run' })).toHaveAttribute('aria-current', 'page');
  await main.getByRole('link', { name: 'Progress' }).click();
  const sub = page.getByRole('navigation', { name: 'Progress' });
  await sub.getByRole('link', { name: 'Runs and bests' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your runs' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Progress' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await sub.getByRole('link', { name: 'Weight' }).click();
  await expect(page).toHaveURL(/\/weight$/);
});

test('on a phone the tabs fit along the bottom, and a run has none', async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await app.home.open();
  const main = page.getByRole('navigation', { name: 'Main' });
  const box = await main.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(390);
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeCloseTo(844, 0);
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await expect(main).toHaveCount(0);
});
