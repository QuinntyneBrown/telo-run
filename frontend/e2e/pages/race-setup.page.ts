import type { Locator, Page } from '@playwright/test';

export class RaceSetupPage {
  readonly heading: Locator;
  readonly problem: Locator;
  readonly ownDistance: Locator;
  readonly start: Locator;
  private readonly speed: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Race setup' });
    this.problem = page.getByRole('alert');
    this.ownDistance = page.getByRole('textbox', { name: 'Distance in km' });
    this.speed = page.getByRole('textbox', { name: 'Your speed in km/h' });
    this.start = page.getByRole('button', { name: 'Start race' });
  }

  async open(): Promise<void> {
    await this.page.goto('/race');
  }

  choice(name: string): Locator {
    return this.page.getByRole('radio', { name, exact: true });
  }

  async choose(name: string): Promise<void> {
    await this.choice(name).check();
  }

  async startAt(speedKmh: string): Promise<void> {
    await this.speed.fill(speedKmh);
    await this.start.click();
  }
}
