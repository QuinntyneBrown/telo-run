import type { MonotonicClock, Release } from '@telo-run/api';

export class BrowserClock implements MonotonicClock {
  now(): number {
    return performance.now();
  }

  every(ms: number, tick: () => void): Release {
    const timer = setInterval(tick, ms);
    return () => clearInterval(timer);
  }
}
