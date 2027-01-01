import { expect } from '@playwright/test';

/** One mock: a screen of Telo Run in one state. */
export class MockPage {
  constructor(page) {
    this.page = page;
    this.app = page.locator('.telo');
    this.main = page.getByRole('main');
    this.skipLink = page.getByRole('link', { name: 'Skip to content' });
    this.dialog = page.getByRole('dialog');
    // The panels of a run are named regions: the run goes on beside them.
    this.panels = page.locator('.sheet, .ask');
    this.panel = this.panels.first();
    this.toasts = page.locator('.toasts');
    this.bar = page.getByRole('navigation', { name: 'Mock navigation' });
  }

  /** @param {string} path Folder, screen and state, for example "pages/home/default" */
  async open(path, { theme, chrome = false } = {}) {
    const query = new URLSearchParams();
    if (theme) query.set('theme', theme);
    if (!chrome) query.set('chrome', '0');
    await this.page.goto(`/docs/mocks/${path}.html?${query}`);
  }

  /** A route such as "pages/home/default", to compare with where the browser is. */
  async expectAt(path) {
    await expect(this.page).toHaveURL(
      (url) => decodeURIComponent(url.pathname) === `/docs/mocks/${path}.html`,
    );
  }

  async expectTheme(theme) {
    await expect(this.page.locator('html')).toHaveAttribute('data-theme', theme);
  }

  button(name) {
    return this.app.getByRole('button', { name, exact: typeof name === 'string' });
  }

  link(name) {
    return this.app.getByRole('link', { name });
  }

  menuLink(name) {
    // The place you are at also carries the logo, whose name comes first
    return this.page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: new RegExp(`(^| )${name}$`) });
  }

  /** Asks the page and not ":focus", which does not match a date field while its calendar button has the focus. */
  focusIsInDialog() {
    return this.dialog.evaluate((dialog) => dialog.contains(document.activeElement));
  }

  async openStatesList() {
    await this.bar.locator('summary').click();
  }

  /** How far the page is wider than the window. Nothing may scroll sideways. */
  sidewaysScroll() {
    return this.page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  }

  /** What a page needs to be read without seeing it, as a list of faults. */
  structureFaults() {
    return this.page.evaluate(() => {
      const faults = [];
      const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
      const twice = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (twice.length) faults.push(`ids used twice: ${twice}`);
      const mains = document.querySelectorAll('main, [role=main]').length;
      if (mains !== 1) faults.push(`${mains} main areas`);
      const titles = document.querySelectorAll('h1').length;
      if (titles !== 1) faults.push(`${titles} h1 headings`);
      for (const element of document.querySelectorAll(
        '[aria-labelledby], [aria-describedby], [aria-controls]',
      )) {
        for (const name of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
          for (const id of (element.getAttribute(name) ?? '').split(/\s+/).filter(Boolean)) {
            if (!document.getElementById(id)) faults.push(`${name} points to a missing ${id}`);
          }
        }
      }
      return faults;
    });
  }

  /** Every stop of Tab from the top of the page until the focus leaves it. */
  async tabStops(limit = 80) {
    const stops = [];
    for (let index = 0; index < limit; index++) {
      await this.page.keyboard.press('Tab');
      const stop = await this.page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const holder = element.closest('label')
          ? getComputedStyle(element.closest('label'))
          : style;
        const ring = (css) => css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) >= 2;
        return {
          name:
            element.getAttribute('aria-label') ||
            element.textContent.trim().replace(/\s+/g, ' ') ||
            element.name,
          inView: box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth,
          ring: ring(style) || ring(holder),
          inert: !!element.closest('[inert]'),
          order: [...document.querySelectorAll('*')].indexOf(element),
        };
      });
      if (!stop) break;
      stops.push(stop);
    }
    return stops;
  }
}
