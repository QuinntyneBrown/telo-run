import type { Page } from '@playwright/test';

export class NotFoundPage {
  readonly heading;
  private readonly homeLink;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'This page does not exist' });
    this.homeLink = page.getByRole('link', { name: 'Go to Home' });
  }

  async open(address: string): Promise<void> {
    await this.page.goto(address);
  }

  async goHome(): Promise<void> {
    await this.homeLink.click();
  }
}
