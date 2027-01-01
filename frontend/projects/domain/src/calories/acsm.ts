const WALKING_TO_KMH = 6;
const RUNNING_FROM_KMH = 8;

/** Oxygen used in ml/kg/min, by the equations of the American College of Sports Medicine (docs/calories.md). */
export function oxygenCost(speedKmh: number, inclinePercent: number): number {
  const speed = (speedKmh * 1000) / 60;
  const grade = inclinePercent / 100;
  const walking = 0.1 * speed + 1.8 * speed * grade + REST;
  const running = 0.2 * speed + 0.9 * speed * grade + REST;
  const part = (speedKmh - WALKING_TO_KMH) / (RUNNING_FROM_KMH - WALKING_TO_KMH);
  const share = Math.min(Math.max(part, 0), 1);
  return walking * (1 - share) + running * share;
}

/** Oxygen used at rest, in ml/kg/min. */
export const REST = 3.5;

/** Estimated kcal a minute, including what the body uses at rest. A belt that stands still adds nothing. */
export function acsmRate(speedKmh: number, inclinePercent: number, kg: number): number {
  return speedKmh > 0 ? (oxygenCost(speedKmh, inclinePercent) * kg * 5) / 1000 : 0;
}
