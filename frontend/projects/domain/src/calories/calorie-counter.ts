import type { HeartRateView } from '../heart-rate/heart-rate-view';
import { acsmRate } from './acsm';
import type { Body } from './body';
import { calorieMethod } from './calorie-method';
import { heartRateRate } from './heart-rate-rate';

export interface CalorieInput {
  speedKmh: number;
  inclinePercent: number;
  heartRate: HeartRateView;
}

/** Adds the estimated rate over time. The total never falls, and is unknown without a weight. */
export class CalorieCounter {
  private total = 0;

  constructor(
    private readonly body: Body | null,
    private readonly year: number,
  ) {}

  get kcal(): number | null {
    return this.body && this.total;
  }

  add(input: CalorieInput, ms: number): void {
    if (this.body) this.total += (this.rate(this.body, input) * ms) / 60_000;
  }

  private rate(body: Body, { speedKmh, inclinePercent, heartRate }: CalorieInput): number {
    if (speedKmh === 0) return 0;
    if (
      calorieMethod(body, heartRate) === 'heartRate' &&
      heartRate.kind === 'live' &&
      body.birthYear !== null &&
      body.sex !== null
    )
      return heartRateRate(heartRate.bpm, body.kg, this.year - body.birthYear, body.sex);
    return acsmRate(speedKmh, inclinePercent, body.kg);
  }
}
