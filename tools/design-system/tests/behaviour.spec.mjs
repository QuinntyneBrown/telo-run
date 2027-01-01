import { expect, test } from './fixtures.mjs';

const white = 'rgb(255, 255, 255)';

test('Night changes the page and the mocks in it, and is remembered', async ({ system, page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await system.open('components/dialog.html');
  expect(await system.background()).toBe(white);
  await expect(system.frames.first()).toHaveAttribute('src', /theme=light/);
  await system.night.click();
  await expect(system.night).toHaveAttribute('aria-pressed', 'true');
  expect(await system.background()).not.toBe(white);
  await expect(system.frames.first()).toHaveAttribute('src', /theme=dark/);

  await system.open('index.html');
  await expect(system.night).toHaveAttribute('aria-pressed', 'true');
  expect(await system.background()).not.toBe(white);
  await system.night.click();
  expect(await system.background()).toBe(white);
});

test('the device decides until a theme is chosen', async ({ system, page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await system.open();
  await expect(system.night).toHaveAttribute('aria-pressed', 'true');
  expect(await system.background()).not.toBe(white);
});

test('the keyboard goes past the menu to the content', async ({ system, page }) => {
  // A mock in a frame that has a dialog must not take the focus.
  await system.open('components/dialog.html');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await expect(system.skip).toBeFocused();
  await expect(system.skip).toHaveCSS('clip-path', 'none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('the menu shows the page you are on, and only its group is open on a phone', async ({ system, page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await system.open('patterns/forms.html');
  await expect(system.current).toHaveText('Forms');
  await expect(system.current).toBeVisible();
  await expect(system.menu.getByRole('link', { name: 'Button', exact: true })).toBeHidden();
  await system.group('Components').click();
  await system.menu.getByRole('link', { name: 'Button', exact: true }).click();
  await expect(system.title).toHaveText('Button');
});

test('every page can be opened from the index', async ({ system, page }) => {
  await system.open();
  const links = await system.main.getByRole('link').evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  const menu = await system.menu.getByRole('link').evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  for (const href of menu.filter((href) => href !== 'index.html')) {
    expect.soft(links, href).toContain(href);
    expect.soft((await page.request.get(`/docs/design-system/${href}`)).status(), href).toBe(200);
  }
});

test('the demonstration of movement moves, and not with reduced motion', async ({ system, page }) => {
  await system.open('foundations/motion.html');
  const dot = page.locator('.dot').last();
  const before = (await dot.boundingBox()).x;
  await page.getByRole('button', { name: /Rise/ }).click();
  await expect.poll(async () => (await dot.boundingBox()).x).toBeGreaterThan(before + 90);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await system.open('foundations/motion.html');
  await expect(dot).toHaveCSS('transition-duration', /^(1e-05s|0s|0\.00001s)$/);
});
