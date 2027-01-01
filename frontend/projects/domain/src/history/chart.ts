const PIXELS_A_TICK = 60;
const MOST_TICKS = 6;
const steps = [1, 2, 2.5, 5, 10];

/** Round tick values that cover the range, no more than fit the width. */
export function axisTicks(min: number, max: number, width: number): number[] {
  if (min === max) return axisTicks(min - 1, max + 1, width);
  const most = Math.min(MOST_TICKS, Math.max(2, Math.floor(width / PIXELS_A_TICK) + 1));
  const magnitude = 10 ** Math.floor(Math.log10((max - min) / (most - 1)));
  for (let scale = magnitude; ; scale *= 10)
    for (const step of steps) {
      const size = step * scale;
      const first = Math.floor(min / size) * size;
      const last = Math.ceil(max / size) * size;
      const count = Math.round((last - first) / size) + 1;
      if (count <= most)
        return Array.from({ length: count }, (_, index) =>
          Number((first + index * size).toPrecision(12)),
        );
    }
}

/** What a chart shows, in words. It stays when the chart cannot be drawn. */
export function chartSentence(
  name: string,
  values: readonly (number | null)[],
  show: (value: number) => string,
): string {
  const known = values.filter((value) => value !== null);
  const latest = known.at(-1);
  if (latest === undefined) return `${name}: nothing in this range yet.`;
  if (known.length === 1) return `${name}: one value, ${show(latest)}.`;
  return `${name}: ${known.length} values, from ${show(Math.min(...known))} to ${show(
    Math.max(...known),
  )}, the latest ${show(latest)}.`;
}
