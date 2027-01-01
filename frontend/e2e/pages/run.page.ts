import type { Locator, Page } from '@playwright/test';
import { CourseLine } from '../components/course-line';
import { SpeedControl } from '../components/speed-control';

export class RunPage {
  readonly speed: SpeedControl;
  readonly course: CourseLine;
  readonly countdown: Locator;
  readonly instruction: Locator;
  readonly place: Locator;
  readonly gap: Locator;
  readonly pace: Locator;
  readonly distanceLeft: Locator;
  readonly heartRate: Locator;
  readonly pauseButton: Locator;
  readonly resumeButton: Locator;
  readonly endButton: Locator;
  readonly message: Locator;
  readonly question: Locator;
  readonly standings: Locator;
  readonly result: Locator;
  readonly finishTime: Locator;
  readonly details: Locator;

  constructor(private readonly page: Page) {
    this.speed = new SpeedControl(page);
    this.course = new CourseLine(page);
    this.countdown = page.getByTestId('countdown');
    this.instruction = page.getByRole('heading', { level: 1, name: /^Bring the belt up to/ });
    this.place = page.getByTestId('place');
    this.gap = page.getByRole('button', { name: /full field$/ });
    this.pace = page.getByTestId('pace');
    this.distanceLeft = page.getByTestId('distance-left');
    this.heartRate = page.getByTestId('heart-rate');
    this.pauseButton = page.getByRole('button', { name: 'Pause run' });
    this.resumeButton = page.getByRole('button', { name: 'Resume run' });
    this.endButton = page.getByRole('button', { name: 'End run', exact: true });
    this.message = page.getByRole('status');
    this.question = page.getByRole('dialog', { name: 'End this run?' });
    this.standings = page.getByRole('region', { name: 'Full field' }).getByRole('row');
    this.result = page.getByRole('heading', { level: 1 });
    this.finishTime = page.getByTestId('finish-time');
    this.details = page.getByRole('region', { name: 'Details' });
  }

  async cancel(): Promise<void> {
    await this.page.getByRole('button', { name: 'Cancel start' }).click();
  }

  async pause(): Promise<void> {
    await this.pauseButton.click();
  }

  async resume(): Promise<void> {
    await this.resumeButton.click();
  }

  /** Opens the question, and answers it. */
  async end(answer: 'Yes, end run' | 'No, go back'): Promise<void> {
    await this.endButton.click();
    await this.question.getByRole('button', { name: answer }).click();
  }

  async openField(): Promise<void> {
    await this.gap.click();
  }

  async closeField(): Promise<void> {
    await this.page.getByRole('button', { name: 'Close' }).click();
  }

  async openDetails(): Promise<void> {
    await this.page.getByRole('button', { name: 'Details' }).click();
  }

  async runAgain(): Promise<void> {
    await this.page.getByRole('button', { name: 'Run again' }).click();
  }

  async done(): Promise<void> {
    await this.page.getByRole('link', { name: 'Done' }).click();
  }

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }
}
