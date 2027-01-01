import type { Locator, Page } from '@playwright/test';

export class BandPage {
  readonly heading: Locator;
  readonly state: Locator;
  readonly heartRate: Locator;
  readonly trying: Locator;
  readonly notice: Locator;
  readonly connectBand: Locator;
  readonly searchAll: Locator;
  private readonly useSimulated: Locator;
  private readonly disconnectButton: Locator;
  private readonly homeLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Heart rate band' });
    this.state = page.getByRole('status');
    this.heartRate = page.getByTestId('heart-rate');
    this.trying = page.getByRole('region', { name: 'Try the app without a band' });
    this.notice = page.getByTestId('notice');
    this.connectBand = page.getByRole('button', { name: 'Connect a band' });
    this.searchAll = page.getByRole('button', { name: 'Search every nearby device' });
    this.useSimulated = this.trying.getByRole('button', { name: 'Use the simulated band' });
    this.disconnectButton = page.getByRole('button', { name: 'Disconnect' });
    this.homeLink = page.getByRole('link', { name: 'Run' });
  }

  async open(): Promise<void> {
    await this.page.goto('/band');
  }

  async useSimulatedBand(): Promise<void> {
    await this.useSimulated.click();
  }

  async disconnect(): Promise<void> {
    await this.disconnectButton.click();
  }

  async goHome(): Promise<void> {
    await this.homeLink.click();
  }
}
