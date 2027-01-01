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
