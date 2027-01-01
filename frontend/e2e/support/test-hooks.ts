import type { Page } from '@playwright/test';

/** What projects/run/src/app/testing/provide-test-hooks.e2e.ts puts on the window of the e2e build. */
interface Hooks {
  pass(ms: number): void;
  speed(kmh: number): void;
  legs(kmh: number): void;
  band: Record<'dropOut' | 'reconnect' | 'loseContact' | 'regainContact', () => void>;
}
const hooks = (): Hooks => (window as unknown as { teloRunTest: Hooks }).teloRunTest;
const source = `(${hooks.toString()})()`;

export class TestClock {
  constructor(private readonly page: Page) {}

  /** Lets time pass at once. Every tick inside it happens at its own moment. */
  async run(time: { minutes?: number; seconds?: number }): Promise<void> {
    const ms = ((time.minutes ?? 0) * 60 + (time.seconds ?? 0)) * 1000;
    await this.page.evaluate(`${source}.pass(${ms})`);
  }
}

/** How fast the runner goes. */
export class TestLegs {
  constructor(private readonly page: Page) {}

  /** The speed itself, without a band in between. */
  async goAt(kmh: number): Promise<void> {
    await this.page.evaluate(`${source}.speed(${kmh})`);
  }

  /** Steps at the cadence of this speed, which the simulated band counts. */
  async stepAt(kmh: number): Promise<void> {
    await this.page.evaluate(`${source}.legs(${kmh})`);
  }
}

export class TestBand {
  constructor(private readonly page: Page) {}

  async dropOut(): Promise<void> {
    await this.page.evaluate(`${source}.band.dropOut()`);
  }

  async reconnect(): Promise<void> {
    await this.page.evaluate(`${source}.band.reconnect()`);
  }
}
