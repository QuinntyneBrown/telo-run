import { acsmRate } from '../calories/acsm';
import { cadenceFor } from '../gait/cadence';

/** What a band counts by itself. Its calories are its own estimate and never join the app's. */
export interface BandTotals {
  steps: number;
  calories: number;
}

const RUNNING_FROM_KMH = 6.5;
/** Inside 140 to 200 a minute, so that whole steps stay inside it too. */
const RUNNING_STEPS = [142, 198] as const;
/** A band does not know the runner's weight, so the simulated one assumes this. */
const ASSUMED_KG = 70;

/** Made-up totals that follow the speed and never fall. */
export class StepModel {
  private steps = 0;
  private calories = 0;

  get totals(): BandTotals {
    return { steps: Math.floor(this.steps), calories: Math.floor(this.calories) };
  }

  advance(seconds: number, speedKmh: number, inclinePercent: number): void {
    const cadence = cadenceFor(speedKmh);
    const running = speedKmh >= RUNNING_FROM_KMH;
    this.steps +=
      ((running ? Math.min(Math.max(cadence, RUNNING_STEPS[0]), RUNNING_STEPS[1]) : cadence) *
        seconds) /
      60;
    this.calories += (acsmRate(speedKmh, inclinePercent, ASSUMED_KG) * seconds) / 60;
  }
}
