/** Steps a minute by speed in km/h, for a runner of 175 cm. A design choice, not physiology. */
const table = [
  { kmh: 3, steps: 95 },
  { kmh: 5, steps: 112 },
  { kmh: 6.5, steps: 126 },
  { kmh: 8, steps: 150 },
  { kmh: 10, steps: 162 },
  { kmh: 16, steps: 182 },
  { kmh: 25, steps: 205 },
] as const;

export function cadenceFor(speedKmh: number, heightCm = 175): number {
  if (speedKmh <= 0) return 0;
  const below = table.findLast(({ kmh }) => kmh <= speedKmh) ?? table[0];
  const above = table.find(({ kmh }) => kmh > speedKmh) ?? below;
  const part =
    above.kmh > below.kmh ? Math.max((speedKmh - below.kmh) / (above.kmh - below.kmh), 0) : 0;
  const steps = below.steps + part * (above.steps - below.steps);
  return Math.min(Math.max(steps * Math.sqrt(175 / heightCm), 90), 210);
}
