import { strideRange, type Stride } from '../gait/step-tracker';
import { cleanDeviceName } from '../band/device-name';
import { longestName, maxEntries, type PlaylistEntry } from '../music/playlist';
import { videoIdFrom, watchAddress } from '../music/youtube-link';
import { heightRange, weightRange } from '../progress/body-measures';
import type { WeightEntry } from '../progress/weight';
import type { PointRow, Profile, RememberedDevice, Settings, StoredRun } from './records';

/**
 * Stored and imported values are untrusted (L2-090). Each check copies a good value field by field
 * into a new object, and answers undefined for anything else.
 */
export type Checker<T> = (value: unknown) => T | undefined;

export const DEFAULT_SETTINGS: Settings = {
  units: 'metric',
  music: 'none',
  repeat: 'all',
  youtubeAccepted: null,
  motion: 'device',
  shortcuts: true,
  hideWeight: false,
  theme: 'device',
  courseView: 'live',
  quality: 'medium',
  stride: null,
};

export const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

const between = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && value >= min && value <= max;

const oneOf = <T extends string>(value: unknown, choices: readonly T[]): value is T =>
  typeof value === 'string' && (choices as readonly string[]).includes(value);

const day = /^\d{4}-\d{2}-\d{2}$/;
const instant = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
const word = /^[a-z][a-zA-Z]{0,19}$/;

export const checkWeight: Checker<WeightEntry> = (value) => {
  const found = asRecord(value);
  return found &&
    typeof found['date'] === 'string' &&
    day.test(found['date']) &&
    between(found['kg'], weightRange.min, weightRange.max)
    ? { date: found['date'], kg: found['kg'] }
    : undefined;
};

export const checkProfile: Checker<Profile> = (value) => {
  const found = asRecord(value);
  if (!found) return undefined;
  const { heightCm, birthYear, sex, goalKg } = found;
  // A goal may be set before a height is given.
  if (!(heightCm === null || between(heightCm, heightRange.min, heightRange.max))) return undefined;
  return {
    heightCm,
    birthYear: between(birthYear, 1900, 2100) ? birthYear : null,
    sex: oneOf(sex, ['female', 'male'] as const) ? sex : null,
    goalKg: between(goalKg, weightRange.min, weightRange.max) ? goalKg : null,
  };
};

export const checkEntry: Checker<PlaylistEntry> = (value) => {
  const found = asRecord(value);
  if (!found) return undefined;
  const { id, videoId, name } = found;
  if (typeof id !== 'string' || typeof videoId !== 'string' || typeof name !== 'string')
    return undefined;
  if (videoIdFrom(watchAddress(videoId)).kind !== 'video') return undefined;
  return {
    id,
    videoId,
    name: name.slice(0, longestName),
    unavailable: found['unavailable'] === true,
  };
};

export const checkPlaylist = (values: readonly unknown[]): PlaylistEntry[] =>
  values
    .map(checkEntry)
    .filter((entry) => entry !== undefined)
    .slice(0, maxEntries);

const checkStride = (value: unknown): Stride | null => {
  const found = asRecord(value);
  const { min, max } = strideRange;
  return found && between(found['walkCm'], min, max) && between(found['runCm'], min, max)
    ? { walkCm: found['walkCm'], runCm: found['runCm'] }
    : null;
};

/** Every setting has a default, so a damaged one never loses the others. */
export function readSettings(value: unknown): Settings {
  const found = asRecord(value) ?? {};
  const { units, music, repeat, motion, theme, youtubeAccepted, shortcuts, hideWeight } = found;
  return {
    units: oneOf(units, ['metric', 'imperial'] as const) ? units : DEFAULT_SETTINGS.units,
    music: oneOf(music, ['none', 'video', 'audio'] as const) ? music : DEFAULT_SETTINGS.music,
    repeat: oneOf(repeat, ['off', 'all', 'one'] as const) ? repeat : DEFAULT_SETTINGS.repeat,
    youtubeAccepted:
      typeof youtubeAccepted === 'string' && day.test(youtubeAccepted) ? youtubeAccepted : null,
    shortcuts: shortcuts !== false,
    hideWeight: hideWeight === true,
    motion: oneOf(motion, ['device', 'reduced', 'full'] as const)
      ? motion
      : DEFAULT_SETTINGS.motion,
    theme: oneOf(theme, ['device', 'light', 'dark'] as const) ? theme : DEFAULT_SETTINGS.theme,
    courseView: found['courseView'] === 'simple' ? 'simple' : 'live',
    quality: oneOf(found['quality'], ['low', 'medium', 'high', 'ultra'] as const)
      ? found['quality']
      : DEFAULT_SETTINGS.quality,
    stride: checkStride(found['stride']),
  };
}

export const checkDevice: Checker<RememberedDevice> = (value) => {
  const found = asRecord(value);
  return found &&
    typeof found['id'] === 'string' &&
    typeof found['name'] === 'string' &&
    oneOf(found['kind'], ['band', 'monitor'] as const)
    ? { id: found['id'], name: cleanDeviceName(found['name']), kind: found['kind'] }
    : undefined;
};

const words = (value: unknown): string[] | undefined =>
  Array.isArray(value) && value.length <= 10 && value.every((item) => word.test(String(item)))
    ? value.map(String)
    : undefined;

function checkRace(value: unknown): StoredRun['race'] {
  const found = asRecord(value);
  if (!found) return undefined;
  const { distanceM, place, size } = found;
  if (distanceM !== null && !between(distanceM, 0, 200_000)) return undefined;
  return {
    distanceM,
    ...(between(place, 1, 99) && between(size, 1, 99) && { place, size }),
  };
}

export const checkRun: Checker<StoredRun> = (value) => {
  const found = asRecord(value);
  const sources = asRecord(found?.['sources']);
  const speed = words(sources?.['speed']);
  const heartRate = words(sources?.['heartRate']);
  if (!found || !speed || !heartRate) return undefined;
  const { id, startedAt, distanceM, runningMs, kcal, recordedM, correction } = found;
  return typeof id === 'string' &&
    id.length > 0 &&
    id.length <= 64 &&
    typeof startedAt === 'string' &&
    instant.test(startedAt) &&
    between(distanceM, 0, 200_000) &&
    between(runningMs, 0, 86_400_000)
    ? {
        id,
        startedAt,
        distanceM,
        runningMs,
        ...(between(kcal, 0, 100_000) && { kcal }),
        ...(between(recordedM, 1, 200_000) &&
          between(correction, 0.001, 1000) && { recordedM, correction }),
        sources: { speed, heartRate },
        ...(checkRace(found['race']) && { race: checkRace(found['race']) }),
      }
    : undefined;
};

/** Rows in order, each value in range. One bad row refuses the whole recording. */
export function checkRows(value: unknown): PointRow[] | undefined {
  if (!Array.isArray(value) || value.length > 90_000) return undefined;
  let elapsed = 0;
  let distance = 0;
  const rows: PointRow[] = [];
  for (const row of value) {
    if (!Array.isArray(row)) return undefined;
    const [ms, mm, speed, incline, bpm, source] = row as unknown[];
    if (
      !between(ms, elapsed, 86_400_000) ||
      !between(mm, distance, 200_000_000) ||
      !between(speed, 0, 4000) ||
      !between(incline, -40, 80) ||
      !(bpm === null || between(bpm, 30, 250)) ||
      typeof source !== 'string' ||
      !word.test(source)
    )
      return undefined;
    elapsed = ms;
    distance = mm;
    rows.push([ms, mm, speed, incline, bpm, source]);
  }
  return rows;
}
