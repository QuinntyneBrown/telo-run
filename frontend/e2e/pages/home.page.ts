import type { Locator, Page } from '@playwright/test';
import { TestLegs } from '../support/test-hooks';

type Pace = 'Walk' | 'Jog' | 'Run';

export class HomePage {
  readonly heading: Locator;
  readonly field: Locator;
  readonly safety: Locator;
  readonly problem: Locator;
  readonly fields: Locator;
  private readonly change: Locator;
  private readonly start: Locator;
  private readonly bandLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: '5 km race' });
    this.field = page.getByText('seven simulated runners');
    this.safety = page.getByRole('note', { name: 'Safety' });
    this.problem = page.getByRole('alert');
    this.fields = page.getByRole('textbox');
    this.change = page.getByRole('button', { name: 'Change' });
    this.start = page.getByRole('button', { name: 'Start', exact: true });
    this.bandLink = page.getByRole('link', { name: 'Band', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  /** The button that starts a race against runners of this pace. */
  quickStart(name: Pace): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  /** Starts it, and runs at this speed. */
  async race(name: Pace, kmh: number): Promise<void> {
    await new TestLegs(this.page).goAt(kmh);
    await this.quickStart(name).click();
  }

  async openChange(): Promise<void> {
    await this.change.click();
  }

  async startChosen(): Promise<void> {
    await this.start.click();
  }

  async goToBand(): Promise<void> {
    await this.bandLink.click();
  }
}
