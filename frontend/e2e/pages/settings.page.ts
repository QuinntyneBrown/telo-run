import type { Locator, Page } from '@playwright/test';

export class SettingsPage {
  readonly heading: Locator;
  readonly status: Locator;
  readonly problem: Locator;
  readonly height: Locator;
  readonly birthYear: Locator;
  private readonly weight: Locator;
  private readonly save: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Settings' });
    this.status = page.getByRole('status');
    this.problem = page.getByRole('alert');
    this.height = page.getByRole('textbox', { name: 'Height in cm' });
    this.birthYear = page.getByRole('textbox', { name: 'Birth year (optional)' });
    this.weight = page.getByRole('textbox', { name: /^Weight in/ });
    this.save = page.getByRole('button', { name: 'Save', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/settings');
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async choose(units: 'Metric' | 'Imperial'): Promise<void> {
    await this.page.getByRole('radio', { name: units }).check();
  }

  async saveBody(height: string, weight: string): Promise<void> {
    await this.height.fill(height);
    await this.weight.fill(weight);
    await this.save.click();
  }
}
