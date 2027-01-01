import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';

/** The privacy and help pages, and the links to them at the foot of every screen outside a run. */
export class InformationPage {
  readonly title: Locator;
  readonly text: Locator;
  readonly footer: Locator;
  readonly log: Locator;
  private readonly privacy: Locator;
  private readonly help: Locator;

  constructor(private readonly page: Page) {
    this.log = page.getByRole('region', { name: 'Problem log' });
    this.title = page.getByRole('heading', { level: 1 });
    this.text = page.getByRole('main');
    this.footer = page.getByRole('contentinfo');
    this.privacy = this.footer.getByRole('link', { name: 'Privacy' });
    this.help = this.footer.getByRole('link', { name: 'Help and safety' });
  }

  /** What sticks out of the page sideways, on whichever screen is open. */
  overflowing(): Promise<string[]> {
    return this.page.evaluate(() => {
      const wide = document.documentElement.clientWidth;
      return [...document.querySelectorAll('body *')]
        .filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 1 && (box.right > wide + 0.5 || box.left < -0.5);
        })
        .map((element) => `${element.tagName.toLowerCase()}.${element.getAttribute('class')}`);
    });
  }

  /** The WCAG 2.2 A and AA rules that the open screen breaks, each with the first element that does. */
  async violations(): Promise<string[]> {
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
    const result = await new AxeBuilder({ page: this.page }).withTags(tags).analyze();
    return result.violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`);
  }

  async openHelp(): Promise<void> {
    await this.page.goto('/help');
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async clearLog(): Promise<void> {
    await this.log.getByRole('button', { name: 'Clear the log' }).click();
  }

  async goToPrivacy(): Promise<void> {
    await this.privacy.click();
  }

  async goToHelp(): Promise<void> {
    await this.help.click();
  }
}
