import type { Locator, Page } from '@playwright/test';

export class WeightPage {
  readonly heading: Locator;
  readonly status: Locator;
  readonly problem: Locator;
  readonly entries: Locator;
  readonly trend: Locator;
  readonly summary: Locator;
  readonly chart: Locator;
  private readonly weight: Locator;
  private readonly date: Locator;
  private readonly add: Locator;
  private readonly goal: Locator;
  private readonly setGoalButton: Locator;
  private readonly undoButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Weight' });
    this.status = page.getByRole('status');
    this.problem = page.getByRole('alert');
    this.entries = page.getByRole('list', { name: 'Weights' }).getByRole('listitem');
    this.trend = page.getByText(/7-day trend/);
    this.summary = page.getByRole('region', { name: 'So far' });
    this.chart = page.getByRole('img', { name: /^Weight:/ });
    this.weight = page.getByRole('textbox', { name: /^Weight in/ });
    this.date = page.getByLabel('Date');
    this.add = page.getByRole('button', { name: 'Add', exact: true });
    this.goal = page.getByRole('textbox', { name: /^Goal in/ });
    this.setGoalButton = page.getByRole('button', { name: 'Set goal' });
    this.undoButton = page.getByRole('button', { name: 'Undo' });
  }

  async open(): Promise<void> {
    await this.page.goto('/weight');
  }

  /** Without a date, the page's own date is used, which is today. */
  async addWeight(text: string, date?: string): Promise<void> {
    if (date) await this.date.fill(date);
    await this.weight.fill(text);
    await this.add.click();
  }

  async setGoal(text: string): Promise<void> {
    await this.goal.fill(text);
    await this.setGoalButton.click();
  }

  async delete(date: string): Promise<void> {
    await this.page.getByRole('button', { name: `Delete ${date}` }).click();
  }

  async undo(): Promise<void> {
    await this.undoButton.click();
  }

  undoOffer(): Locator {
    return this.undoButton;
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
