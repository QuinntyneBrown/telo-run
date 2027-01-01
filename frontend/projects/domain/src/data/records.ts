import type { Stride } from '../gait/step-tracker';
import type { Sex } from '../calories/heart-rate-rate';
import type { Repeat } from '../music/playback';
import type { Units } from '../progress/body-measures';

export interface Profile {
  heightCm: number | null;
  birthYear: number | null;
  sex: Sex | null;
  goalKg: number | null;
}

export interface Settings {
  units: Units;
  music: 'none' | 'video' | 'audio';
  repeat: Repeat;
  /** The date the runner accepted YouTube's terms, or null. */
  youtubeAccepted: string | null;
  motion: 'device' | 'reduced' | 'full';
  /** The letter keys of a run, which a runner may turn off. */
  shortcuts: boolean;
  /** No weight, goal or change is shown until the runner asks (L2-077). */
  hideWeight: boolean;
  theme: 'device' | 'light' | 'dark';
  /** The live course behind a run, or the course as one line and nothing to load (L2-066). */
  courseView: 'live' | 'simple';
  quality: 'low' | 'medium' | 'high' | 'ultra';
  /** One step, as the runner measured it. Null: taken from height (L2-115). */
  stride: Stride | null;
}

export interface RememberedDevice {
  id: string;
  name: string;
  kind: 'band' | 'monitor';
}

export interface StoredRun {
  id: string;
  startedAt: string;
  distanceM: number;
  runningMs: number;
  /** Estimated. Null when no weight was known. */
  kcal?: number | null;
  /** Set when the runner corrected the distance: what was recorded, and what every point is multiplied by. */
  recordedM?: number;
  /** What was raced, as it was raced. Left out: kept before this was stored. */
  race?: { distanceM: number | null; place?: number; size?: number };
  correction?: number;
  /** Where each metric came from, so that no value is shown as measured when it was not. */
  sources: { speed: string[]; heartRate: string[] };
}

/** One recorded second, as numbers, because names on each would triple the size. */
export type PointRow = [
  elapsedMs: number,
  distanceMm: number,
  speedCentiKmh: number,
  inclineHalfPercent: number,
  heartRateBpm: number | null,
  heartRateSource: string,
];

export const POINT_FIELDS = [
  'elapsedMs',
  'distanceMm',
  'speedCentiKmh',
  'inclineHalfPercent',
  'heartRateBpm',
  'heartRateSource',
] as const;
