import { expect, manifest, test } from './fixtures.mjs';

for (const width of [360, 1280]) {
  for (const screen of manifest.screens.filter((item) => item.kind === 'page')) {
    test(`${screen.id} can be used with Tab alone at ${width} px`, async ({ mock, page }) => {
      await page.setViewportSize({ width, height: 800 });
      await mock.open(`pages/${screen.id}/default`);
      const stops = await mock.tabStops();

      expect(stops[0].name).toBe('Skip to content');
      expect(stops.length, 'stops of Tab').toBeGreaterThan(1);
      expect(
        stops.filter((stop) => !stop.ring).map((stop) => stop.name),
        'stops without a visible ring',
      ).toEqual([]);
      expect(
        stops.filter((stop) => !stop.inView).map((stop) => stop.name),
        'stops out of sight',
      ).toEqual([]);
      expect(
        stops.filter((stop) => !stop.name),
        'stops without a name',
      ).toEqual([]);
      const orders = stops.map((stop) => stop.order);
      expect(orders, 'Tab follows the order of the page').toEqual(
        [...orders].sort((a, b) => a - b),
      );
    });
  }
}

test('the first press of Tab offers to skip the menu', async ({ mock, page }) => {
  await mock.open('pages/progress/default');
  await page.keyboard.press('Tab');
  await expect(mock.skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  await expect(mock.main.locator(':focus')).toHaveCount(1);
});

test('a switch turns on and off with Space', async ({ mock, page }) => {
  await mock.open('pages/settings/you');
  const control = mock.app.getByRole('switch').first();
  const before = await control.getAttribute('aria-checked');
  await control.focus();
  await page.keyboard.press('Space');
  await expect(control).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
  await expect(control).toContainText(before === 'true' ? 'Off' : 'On');
  await page.keyboard.press('Space');
  await expect(control).toHaveAttribute('aria-checked', before);
});

test('each week of a chart says its value', async ({ mock }) => {
  await mock.open('pages/progress/default');
  const week = mock.app.getByRole('img', { name: /^Week of / }).first();
  await week.focus();
  await expect(mock.app.locator('.chart__tip')).toBeVisible();
  await expect(mock.app.locator('.chart__tip')).toHaveText(/^\d+ \w{3}: \d+:\d\d$/);
});
