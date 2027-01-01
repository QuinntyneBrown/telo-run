import type { Locator, Page } from '@playwright/test';
import { CourseLine } from '../components/course-line';

export class RunPage {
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
  readonly split: Locator;
  readonly question: Locator;
  readonly source: Locator;
  readonly more: Locator;
  readonly alert: Locator;
  readonly standings: Locator;
  readonly result: Locator;
  readonly finishTime: Locator;
  /** Offered once the run is on the device, so the page may then be left at once. */
  readonly raceThis: Locator;
  readonly details: Locator;

  constructor(private readonly page: Page) {
    this.course = new CourseLine(page);
    this.countdown = page.getByTestId('countdown');
    this.instruction = page.getByRole('heading', { level: 1, name: /^Get ready/ });
    this.place = page.getByTestId('place');
    this.gap = page.getByRole('button', { name: /whole field$/ });
    this.pace = page.getByTestId('pace');
    this.distanceLeft = page.getByTestId('distance-left');
    this.heartRate = page.getByTestId('heart-rate');
    this.pauseButton = page.getByRole('button', { name: 'Pause run' });
    this.resumeButton = page.getByRole('button', { name: 'Resume run' });
    this.endButton = page.getByRole('button', { name: 'End run', exact: true });
    this.message = page.locator('.run-page__says').getByRole('status');
    this.split = page.getByRole('status', { name: 'Split' });
    this.question = page.getByRole('dialog', { name: /^End (this run|the race here)\?$/ });
    this.source = page.getByRole('region', { name: 'Where this comes from' });
    this.more = page.getByRole('region', { name: 'More about this run', exact: true });
    this.alert = page.locator('.run-page__says').getByRole('alert');
    this.standings = page.getByRole('region', { name: 'The whole field' }).getByRole('listitem');
    this.result = page
      .getByTestId('result')
      .or(page.getByRole('heading', { level: 1, name: /^You ran/ }));
    this.finishTime = page.getByTestId('finish-time');
    this.raceThis = page.getByRole('button', { name: 'Race this run' });
    this.details = page.getByRole('region', { name: 'Details', exact: true });
  }

  async cancel(): Promise<void> {
    await this.page.getByRole('button', { name: 'Cancel start' }).click();
  }

  async pause(): Promise<void> {
    await this.pauseButton.click();
  }

  /** Takes back a resume while it still counts down. */
  async stayPaused(): Promise<void> {
    await this.page.getByRole('button', { name: 'Stay paused' }).click();
  }

  async resume(): Promise<void> {
    await this.resumeButton.click();
  }

  /** Opens the question, and answers it. */
  async end(answer: 'End run' | 'Stay paused'): Promise<void> {
    await this.endButton.click();
    await this.question.getByRole('button', { name: answer, exact: true }).click();
  }

  /** Presses a number, which says where it comes from. */
  async ask(number: Locator): Promise<void> {
    await number.click();
  }

  async openMore(): Promise<void> {
    await this.page.getByRole('button', { name: 'More about this run' }).click();
  }

  async closePanel(): Promise<void> {
    await this.page.locator('[data-panel]').getByRole('button', { name: 'Close' }).first().click();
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
    await this.openDetails();
    await this.page.getByRole('button', { name: 'Run again' }).click();
  }

  async done(): Promise<void> {
    await this.page.getByRole('link', { name: 'Done' }).click();
  }

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }
}
