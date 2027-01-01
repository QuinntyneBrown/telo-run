export type Sex = 'female' | 'male';

/** Estimated kcal a minute from a real heart rate, by Keytel and others, 2005 (docs/calories.md). */
export function heartRateRate(bpm: number, kg: number, years: number, sex: Sex): number {
  const kilojoules =
    sex === 'male'
      ? -55.0969 + 0.6309 * bpm + 0.1988 * kg + 0.2017 * years
      : -20.4022 + 0.4472 * bpm - 0.1263 * kg + 0.074 * years;
  return Math.max(kilojoules / 4.184, 0);
}
