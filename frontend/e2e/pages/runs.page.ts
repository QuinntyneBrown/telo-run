import type { Locator, Page } from '@playwright/test';

export class RunsPage {
  readonly heading: Locator;
  readonly runs: Locator;
  readonly bests: Locator;
  readonly empty: Locator;
  private readonly link: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Your runs' });
    this.runs = page.getByRole('list', { name: 'Runs' }).getByRole('listitem');
    this.bests = page.getByRole('region', { name: 'Best efforts' });
    this.empty = page.getByText('No runs yet. Your first one appears here.');
    this.link = page.getByRole('link', { name: 'Runs and bests' });
  }

  async open(): Promise<void> {
    await this.page.goto('/runs');
  }

  /** From Home, without loading the app again. */
  async goFromHome(): Promise<void> {
    await this.page.getByRole('link', { name: 'Progress' }).click();
    await this.link.click();
  }

  async deleteFirst(): Promise<void> {
    await this.runs
      .first()
      .getByRole('button', { name: /^Delete/ })
      .click();
  }

  async undo(): Promise<void> {
    await this.page.getByRole('button', { name: 'Undo' }).click();
  }
}
