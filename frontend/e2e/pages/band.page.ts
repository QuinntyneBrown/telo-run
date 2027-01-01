import { readFile } from 'node:fs/promises';
import type { Locator, Page } from '@playwright/test';

export class BandPage {
  readonly heading: Locator;
  readonly state: Locator;
  readonly heartRate: Locator;
  readonly trying: Locator;
  readonly notice: Locator;
  readonly connectBand: Locator;
  readonly searchAll: Locator;
  readonly recording: Locator;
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
    this.recording = page.getByRole('checkbox', { name: 'Record what the band sends' });
    this.useSimulated = this.trying.getByRole('button', { name: 'Use the simulated band' });
    this.disconnectButton = page.getByRole('button', { name: 'Disconnect' });
    this.homeLink = page.getByRole('main').getByRole('link', { name: 'Run' });
  }

  async addNote(note: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Note' }).fill(note);
    await this.page.getByRole('button', { name: 'Add note' }).click();
  }

  /** The text of the downloaded file. */
  async saveRecording(): Promise<string> {
    const download = this.page.waitForEvent('download');
    await this.page.getByRole('button', { name: 'Save recording' }).click();
    return readFile(await (await download).path(), 'utf8');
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
