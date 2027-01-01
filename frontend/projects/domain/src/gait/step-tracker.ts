/** The length of one step, set by the runner. It is longer when running. */
export interface Stride {
  walkCm: number;
  runCm: number;
}

export const strideRange = { min: 30, max: 200 } as const;

/** Design defaults, by height where it is known. The runner's own numbers are better. */
export const strideFor = (heightCm: number | null): Stride => ({
  walkCm: Math.round((heightCm ?? 175) * 0.43),
  runCm: Math.round((heightCm ?? 175) * 0.6),
});

interface Sample {
  at: number;
  steps: number;
}

/** From this many steps a minute, a step is a running one. */
const RUNNING_STEPS = 140;
/** A band reports every few seconds, and not evenly, so a shorter look would jump about. */
const LOOK_BACK_MS = 20_000;
const STILL_AFTER_MS = 12_000;
/** What the first steps after standing are taken as, in steps a millisecond: 115 a minute. */
const FIRST_STEPS = 115 / 60_000;
/** No legs take more: 5 steps a second, with room for a late report. */
const MOST_STEPS = 5 / 1000;
const LATE_MS = 4000;

/** Turns the running step count of a band into speed and distance. Both are estimates: a band measures no distance. */
export class StepTracker {
  /** Distance of every step so far. */
  metres = 0;
  private samples: Sample[] = [];
  private movedAt = Number.NEGATIVE_INFINITY;

  constructor(public stride: Stride) {}

  /** The band's count at this moment. It may be the same as the last one. */
  add(at: number, steps: number): void {
    const last = this.samples.at(-1);
    const taken = last ? steps - last.steps : 0;
    // A lower count is a new day or a restarted band, and a leap is no runner. Count on from there.
    if (!last || taken < 0 || taken > (at - last.at + LATE_MS) * MOST_STEPS) {
      this.samples = [{ at, steps }];
      return;
    }
    if (taken === 0) return;
    // The time spent standing is not part of the pace of the first steps.
    if (at - this.movedAt > STILL_AFTER_MS)
      this.samples = [{ at: Math.max(last.at, at - taken / FIRST_STEPS), steps: last.steps }];
    this.movedAt = at;
    this.samples.push({ at, steps });
    while ((this.samples[1]?.at ?? at) <= at - LOOK_BACK_MS) this.samples.shift();
    this.metres += taken * this.stepMetres();
  }

  /** 0 when the runner stands still. */
  speedKmh(now: number): number {
    if (now - this.movedAt >= STILL_AFTER_MS) return 0;
    return (this.cadence() * this.stepMetres() * 60) / 1000;
  }

  private cadence(): number {
    const [first] = this.samples;
    const last = this.samples.at(-1);
    if (!first || !last || last.at <= first.at) return 0;
    return ((last.steps - first.steps) * 60_000) / (last.at - first.at);
  }

  private stepMetres(): number {
    const { walkCm, runCm } = this.stride;
    return (this.cadence() >= RUNNING_STEPS ? runCm : walkCm) / 100;
  }
}
