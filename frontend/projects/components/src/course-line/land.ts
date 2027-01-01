/** The land from the side, in the design: one height for each 1.25% of the way, in a box of 1000 by 100. */
const heights = [
  44.6, 41.9, 39.5, 37.4, 35.7, 34.2, 33.1, 32.3, 31.8, 31.7, 31.8, 32.2, 32.8, 33.7, 34.8, 36,
  37.3, 38.7, 40.1, 41.6, 43, 44.4, 45.6, 46.8, 47.8, 48.7, 49.3, 49.8, 50.2, 50.3, 50.3, 50.1,
  49.7, 49.2, 48.6, 48, 47.2, 46.5, 45.8, 45.1, 44.6, 44.1, 43.8, 43.7, 43.8, 44.1, 44.7, 45.5,
  46.7, 48.1, 49.8, 51.8, 54.1, 56.6, 59.4, 62.3, 65.5, 68.8, 72.1, 75.6, 79.1, 82.5, 85.9, 89.1,
  92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92,
];

/** The line along the top of the land. */
export const line = `M${heights.map((height, index) => `${(index * 12.5).toFixed(1)} ${height.toFixed(1)}`).join('L')}`;

/** Everything below that line. */
export const land = `${line}V101H0z`;

/** How far down the line lies there, in percent of the box. */
export function heightAt(percent: number): number {
  const at = Math.min(Math.max(percent, 0), 100) / 1.25;
  const before = Math.min(Math.floor(at), heights.length - 2);
  const [from, to] = [heights[before]!, heights[before + 1]!];
  return from + (to - from) * (at - before);
}

/** The same a little deeper, so that no seam shows between it and the block below. */
export const block = `${line}V106H0z`;
