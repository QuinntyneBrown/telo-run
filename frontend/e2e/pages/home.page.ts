import type { Locator, Page } from '@playwright/test';
import { SpeedControl } from '../components/speed-control';

export class HomePage {
  readonly heading: Locator;
  readonly field: Locator;
  readonly safety: Locator;
  readonly problem: Locator;
  readonly fields: Locator;
  readonly speed: SpeedControl;
  private readonly change: Locator;
  private readonly start: Locator;
  private readonly bandLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: '5 km race' });
    this.field = page.getByText('seven simulated runners');
    this.safety = page.getByRole('note', { name: 'Safety' });
    this.problem = page.getByRole('alert');
    this.fields = page.getByRole('textbox');
    this.speed = new SpeedControl(page);
    this.change = page.getByRole('button', { name: 'Change' });
    this.start = page.getByRole('button', { name: 'Start', exact: true });
    this.bandLink = page.getByRole('link', { name: 'Band', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  quickStart(name: 'Walk 5' | 'Jog 8' | 'Run 10'): Locator {
    return this.page.getByRole('button', { name });
  }

  async openOtherSpeed(): Promise<void> {
    await this.change.click();
  }

  async startAtOtherSpeed(): Promise<void> {
    await this.start.click();
  }

  async goToBand(): Promise<void> {
    await this.bandLink.click();
  }
}
