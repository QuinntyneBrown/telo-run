import type { HeartRateView } from '../heart-rate/heart-rate-view';
import type { Body } from './body';

export type CalorieMethod = 'acsm' | 'heartRate';

const LOWEST_BPM = 90;

/** A heart rate counts only when it is real, high enough, and the birth year and sex are known. */
export function calorieMethod(body: Body, heartRate: HeartRateView): CalorieMethod {
  return heartRate.kind === 'live' &&
    heartRate.source === 'measured' &&
    heartRate.bpm >= LOWEST_BPM &&
    body.birthYear !== null &&
    body.sex !== null
    ? 'heartRate'
    : 'acsm';
}
