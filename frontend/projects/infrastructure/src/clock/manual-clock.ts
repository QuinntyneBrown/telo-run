import type { MonotonicClock, Release } from '@telo-run/api';

/** A clock for tests. Time passes only when a test says so. */
export class ManualClock implements MonotonicClock {
  private time = 0;
  private readonly timers = new Set<{ next: number; ms: number; tick: () => void }>();

  now(): number {
    return this.time;
  }

  every(ms: number, tick: () => void): Release {
    const timer = { next: this.time + ms, ms, tick };
    this.timers.add(timer);
    return () => this.timers.delete(timer);
  }

  /** Lets time pass and calls each timer at its own moment, in order. */
  pass(ms: number): void {
    const end = this.time + ms;
    for (;;) {
      const due = [...this.timers].filter(({ next }) => next <= end);
      const timer = due.sort((a, b) => a.next - b.next)[0];
      if (!timer) break;
      this.time = timer.next;
      timer.next += timer.ms;
      timer.tick();
    }
    this.time = end;
  }

  get running(): number {
    return this.timers.size;
  }
}
