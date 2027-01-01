import { oxygenCost, REST } from '../calories/acsm';

const RESTING_BPM = 62;
const RANGE_BPM = 133;
const RISING_SECONDS = 45;
const FALLING_SECONDS = 75;
const FASTEST_RISE = 3;

/** A made-up heart rate that follows the effort. A harder effort always reads higher. */
export class HeartRateModel {
  bpm = RESTING_BPM;

  advance(seconds: number, speedKmh: number, inclinePercent: number): void {
    const effort = oxygenCost(speedKmh, inclinePercent) - REST;
    const gap = RESTING_BPM + RANGE_BPM * (1 - Math.exp(-effort / 45)) - this.bpm;
    const change = gap * (1 - Math.exp(-seconds / (gap > 0 ? RISING_SECONDS : FALLING_SECONDS)));
    this.bpm += Math.min(change, FASTEST_RISE * seconds);
  }
}
