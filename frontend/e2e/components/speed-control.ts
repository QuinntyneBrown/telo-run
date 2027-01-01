import type { Locator, Page } from '@playwright/test';

export type Step = '−0.5' | '−0.1' | '+0.1' | '+0.5';

export class SpeedControl {
  readonly root: Locator;
  /** The value, which also opens all speeds. */
  readonly value: Locator;
  readonly allSpeeds: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByRole('group', { name: 'Speed on your console' });
    this.value = this.root.getByRole('button', { name: /^All speeds/ });
    this.allSpeeds = page.getByRole('group', { name: 'All speeds' });
  }

  button(step: Step): Locator {
    return this.root.getByRole('button', { name: step, exact: true });
  }

  async step(step: Step): Promise<void> {
    await this.button(step).click();
  }

  async openAll(): Promise<void> {
    await this.value.click();
  }

  async choose(kmh: number): Promise<void> {
    await this.allSpeeds.getByRole('button', { name: String(kmh), exact: true }).click();
  }

  /** Presses a button down. The test lets time pass, then lets go. */
  async hold(step: Step): Promise<void> {
    await this.button(step).hover();
    await this.page.mouse.down();
  }

  async letGo(): Promise<void> {
    await this.page.mouse.up();
  }
}
