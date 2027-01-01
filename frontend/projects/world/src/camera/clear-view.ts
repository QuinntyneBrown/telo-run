// A runner who comes between the camera and you, or right up to the lens, would fill the picture. The camera steps aside first.
import type { CameraWish } from './shots';

export interface Spot {
  readonly x: number;
  readonly z: number;
}

/** Metres kept free beside the lens, and beside the line to you further on. */
const AT_LENS = 1.25;
const ON_LINE = 0.72;
const MOST = 1.7;

const ramp = (from: number, to: number, v: number): number => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

export function clearWish(wish: CameraWish, you: Spot, others: readonly Spot[]): CameraWish {
  const [x, y, z] = wish.position;
  const far = Math.hypot(you.x - x, you.z - z);
  if (far < 0.5) return wish;
  const ahead = { x: (you.x - x) / far, z: (you.z - z) / far };
  let left = 0;
  let right = 0;
  for (const other of others) {
    const along = (other.x - x) * ahead.x + (other.z - z) * ahead.z;
    // Positive to the right of the line, as the camera sees it.
    const side = (other.z - z) * ahead.x - (other.x - x) * ahead.z;
    const part = Math.min(Math.max(along / far, 0), 0.8);
    const free = AT_LENS + (ON_LINE - AT_LENS) * ramp(0, 0.35, part);
    const matters = ramp(-1.6, 0.1, along) * (1 - ramp(far - 1.3, far - 0.2, along));
    const step = Math.min(Math.max(free - Math.abs(side), 0) / (1 - part), MOST) * matters;
    if (side > 0) left = Math.max(left, step);
    else right = Math.max(right, step);
  }
  const move = right - left;
  if (move === 0) return wish;
  return { ...wish, position: [x - ahead.z * move, y, z + ahead.x * move] };
}
