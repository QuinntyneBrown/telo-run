import type { Locator, Page } from '@playwright/test';

/** The privacy and help pages, and the links to them at the foot of every screen outside a run. */
export class InformationPage {
  readonly title: Locator;
  readonly text: Locator;
  readonly footer: Locator;
  private readonly privacy: Locator;
  private readonly help: Locator;

  constructor(page: Page) {
    this.title = page.getByRole('heading', { level: 1 });
    this.text = page.getByRole('main');
    this.footer = page.getByRole('contentinfo');
    this.privacy = this.footer.getByRole('link', { name: 'Privacy' });
    this.help = this.footer.getByRole('link', { name: 'Help and safety' });
  }

  async goToPrivacy(): Promise<void> {
    await this.privacy.click();
  }

  async goToHelp(): Promise<void> {
    await this.help.click();
  }
}
