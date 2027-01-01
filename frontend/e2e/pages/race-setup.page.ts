import type { Locator, Page } from '@playwright/test';
import { TestLegs } from '../support/test-hooks';

export class RaceSetupPage {
  readonly heading: Locator;
  readonly problem: Locator;
  readonly ownDistance: Locator;
  readonly start: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Race setup' });
    this.problem = page.getByRole('alert');
    this.ownDistance = page.getByRole('textbox', { name: 'Distance in km' });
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
    await new TestLegs(this.page).goAt(Number(speedKmh));
    await this.start.click();
  }
}
