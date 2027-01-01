import type { Locator, Page } from '@playwright/test';

export class MusicPage {
  readonly heading: Locator;
  readonly entries: Locator;
  readonly status: Locator;
  readonly problem: Locator;
  readonly link: Locator;
  readonly restore: Locator;
  readonly empty: Locator;
  readonly consent: Locator;
  readonly player: Locator;
  readonly bar: Locator;
  private readonly add: Locator;
  private readonly name: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Music' });
    this.entries = page.getByRole('list', { name: 'Playlist' }).getByRole('listitem');
    this.status = page.getByRole('status');
    this.problem = page.getByRole('alert');
    this.link = page.getByRole('textbox', { name: 'YouTube link' });
    this.name = page.getByRole('textbox', { name: 'Name (optional)' });
    this.add = page.getByRole('button', { name: 'Add', exact: true });
    this.restore = page.getByRole('button', { name: 'Restore the first two' });
    this.empty = page.getByText('Paste a YouTube link above to add it.');
    this.consent = page.getByRole('dialog', { name: 'Play from YouTube?' });
    this.player = page.locator('iframe[title="YouTube player"]');
    this.bar = page.getByRole('region', { name: 'Music player' });
  }

  async open(): Promise<void> {
    await this.page.goto('/music');
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async addLink(link: string, name = ''): Promise<void> {
    await this.link.fill(link);
    await this.name.fill(name);
    await this.add.click();
  }

  async press(action: 'Move up' | 'Move down' | 'Remove' | 'Rename', name: string): Promise<void> {
    await this.page.getByRole('button', { name: `${action} ${name}`, exact: true }).click();
  }

  async renameTo(name: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'New name' }).fill(name);
    await this.page.getByRole('button', { name: 'Save name' }).click();
  }

  async drag(from: number, to: number): Promise<void> {
    await this.entries.nth(from).dragTo(this.entries.nth(to));
  }

  async play(name: string): Promise<void> {
    await this.page.getByRole('button', { name: `Play ${name}`, exact: true }).click();
  }

  async accept(): Promise<void> {
    await this.consent.getByRole('button', { name: 'Accept and play' }).click();
  }

  async decline(): Promise<void> {
    await this.consent.getByRole('button', { name: 'Not now' }).click();
  }

  async control(name: 'Pause' | 'Resume' | 'Next' | 'Stop music' | 'Try again'): Promise<void> {
    await this.bar.getByRole('button', { name, exact: true }).click();
  }

  async undo(): Promise<void> {
    await this.page.getByRole('button', { name: 'Undo' }).click();
  }
}
