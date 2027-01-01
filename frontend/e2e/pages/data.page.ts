import { readFile } from 'node:fs/promises';
import type { Locator, Page } from '@playwright/test';

export class DataPage {
  readonly heading: Locator;
  readonly status: Locator;
  readonly problem: Locator;
  readonly warning: Locator;
  readonly found: Locator;
  readonly deleteAll: Locator;
  private readonly exportButton: Locator;
  private readonly fileInput: Locator;
  private readonly merge: Locator;
  private readonly replace: Locator;
  private readonly askDelete: Locator;
  private readonly understood: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Your data' });
    this.status = page.getByRole('status');
    this.problem = page.getByRole('alert');
    this.warning = page.getByText('The file is not encrypted and holds personal data.');
    this.found = page.getByRole('region', { name: 'Import' });
    this.exportButton = page.getByRole('button', { name: 'Export', exact: true });
    this.fileInput = page.getByLabel('Choose an export file');
    this.merge = page.getByRole('button', { name: 'Add to what is here' });
    this.replace = page.getByRole('button', { name: 'Replace everything' });
    this.askDelete = page.getByRole('button', { name: 'Delete my data' });
    this.understood = page.getByRole('checkbox', { name: 'I understand this cannot be undone' });
    this.deleteAll = page.getByRole('button', { name: 'Delete all my data' });
  }

  async open(): Promise<void> {
    await this.page.goto('/settings/data');
  }

  async export(): Promise<{ name: string; text: string }> {
    const download = this.page.waitForEvent('download');
    await this.exportButton.click();
    const file = await download;
    return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
  }

  async choose(text: string): Promise<void> {
    await this.fileInput.setInputFiles({
      name: 'telo-run.json',
      mimeType: 'application/json',
      buffer: Buffer.from(text),
    });
  }

  async addToWhatIsHere(): Promise<void> {
    await this.merge.click();
  }

  async replaceEverything(): Promise<void> {
    await this.replace.click();
  }

  async startDelete(): Promise<void> {
    await this.askDelete.click();
  }

  async confirmUnderstood(): Promise<void> {
    await this.understood.check();
  }
}
