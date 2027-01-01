import type { Page } from '@playwright/test';

export class HomePage {
  readonly heading;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: '5 km race' });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }
}
