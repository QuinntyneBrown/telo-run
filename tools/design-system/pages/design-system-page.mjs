/** A page of the design system. */
export class DesignSystemPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.main = page.getByRole('main');
    this.menu = page.getByRole('navigation', { name: 'Design system' });
    this.night = page.getByRole('button', { name: 'Night', exact: true });
    this.skip = page.getByRole('link', { name: 'Skip to content' });
    this.current = this.menu.locator('[aria-current="page"]');
    this.frames = page.locator('iframe');
    this.ratios = page.locator('[data-contrast]');
  }

  async open(path = 'index.html', theme) {
    await this.page.goto(`/docs/design-system/${path}${theme ? `?theme=${theme}` : ''}`);
    await this.page.evaluate(() => document.fonts.ready);
  }

  group(name) {
    return this.menu.locator('summary', { hasText: name });
  }

  background() {
    return this.page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  }

  /** How far the page can be scrolled sideways. */
  sideways() {
    return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  }

  /** Colours that are too close, tokens without a value and parts of an anatomy that are not in its picture. */
  broken() {
    return this.page.evaluate(() => [
      ...[...document.querySelectorAll('[data-contrast]:not([data-pass="true"])')].map((cell) => `${cell.dataset.contrast} ${cell.textContent}`),
      ...[...document.querySelectorAll('[data-token]')].filter((cell) => cell.textContent === '(unset)').map((cell) => cell.dataset.token),
      ...[...document.querySelectorAll('.ds-anatomy [data-part]')]
        .filter((part) => !part.closest('.ds-anatomy').querySelector('.ds-anatomy__figure').querySelector(part.dataset.part))
        .map((part) => part.dataset.part),
    ]);
  }
}
