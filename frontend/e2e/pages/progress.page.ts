import type { Locator, Page } from '@playwright/test';

export class ProgressPage {
  readonly heading: Locator;
  readonly empty: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Progress' });
    this.empty = page.getByText('Your charts appear after your first run.');
  }

  async open(): Promise<void> {
    await this.page.goto('/progress');
  }

  async choose(range: '4 weeks' | '3 months' | 'Year' | 'All time'): Promise<void> {
    await this.page.getByRole('radio', { name: range }).check();
  }

  section(name: string): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  points(name: string): Locator {
    return this.section(name).getByRole('img');
  }

  async showTable(name: string): Promise<void> {
    await this.section(name).getByText('Show as a table').click();
  }

  rows(name: string): Locator {
    return this.section(name).getByRole('row');
  }
}
