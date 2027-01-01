import type { RunEngine } from './run-engine';

/** A speed chosen at this running time. */
export interface SpeedChange {
  atMs: number;
  speedKmh: number;
  inclinePercent?: number;
}

const COUNTDOWN_MS = 5000;

/**
 * Brings a new engine to where a saved run was, and pauses it at `now` (L2-035). The run is played as though it had
 * just happened, so the time the app was closed counts as neither running time nor distance.
 */
export function replayRun(
  engine: RunEngine,
  changes: readonly SpeedChange[],
  runningMs: number,
  now: number,
  /** Called once for each second of the replay, and at its end. */
  each: (at: number) => void = () => undefined,
): void {
  const zero = now - runningMs;
  engine.start(zero - COUNTDOWN_MS);
  const pending = [...changes];
  for (
    let ms = 0;
    ms <= runningMs;
    ms = ms === runningMs ? ms + 1 : Math.min(ms + 1000, runningMs)
  ) {
    while (pending[0] && pending[0].atMs <= ms) {
      const { atMs, speedKmh, inclinePercent = 0 } = pending.shift() as SpeedChange;
      engine.setSpeed(zero + atMs, speedKmh);
      engine.setIncline(zero + atMs, inclinePercent);
    }
    engine.advance(zero + ms);
    each(zero + ms);
  }
  engine.pause(now);
}
