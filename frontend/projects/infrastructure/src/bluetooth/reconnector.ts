import type { MonotonicClock, Release } from '@telo-run/api';
import { retryDelay } from '@telo-run/domain';

const OUTSIDE_A_RUN_MS = 120_000;

/** Tries again after 1, 2, 4, 8 and then 15 seconds, for as long as a run lasts, or for 2 minutes outside one (L2-008). */
export class Reconnector {
  private release: Release = () => undefined;
  private token = 0;

  constructor(
    private readonly clock: MonotonicClock,
    private readonly inARun: () => boolean,
  ) {}

  /** `attempt` answers true when the device is ready again. */
  start(attempt: () => Promise<boolean>, giveUp: () => void): void {
    this.stop();
    this.schedule(++this.token, 1, this.clock.now(), attempt, giveUp);
  }

  stop(): void {
    this.token++;
    this.release();
  }

  private schedule(
    token: number,
    number: number,
    droppedAt: number,
    attempt: () => Promise<boolean>,
    giveUp: () => void,
  ): void {
    const wait = retryDelay(number);
    if (!this.inARun() && this.clock.now() + wait - droppedAt > OUTSIDE_A_RUN_MS) return giveUp();
    this.release = this.clock.every(wait, () => {
      this.release();
      void attempt().then((ready) => {
        if (!ready && token === this.token)
          this.schedule(token, number + 1, droppedAt, attempt, giveUp);
      });
    });
  }
}

/** One attempt, limited to 15 seconds. True when `work` succeeded in time. */
export function within(
  clock: MonotonicClock,
  ms: number,
  work: () => Promise<void>,
): Promise<boolean> {
  return new Promise((done) => {
    let settled = false;
    const deadline = clock.every(ms, () => finish(false));
    const finish = (ready: boolean) => {
      if (settled) return;
      settled = true;
      deadline();
      done(ready);
    };
    work().then(
      () => finish(true),
      () => finish(false),
    );
  });
}
