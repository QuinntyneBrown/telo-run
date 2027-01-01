import { SeededRandom } from './seeded-random';

export const pacingStyles = ['even', 'fading', 'strongFinish'] as const;
export type PacingStyle = (typeof pacingStyles)[number];

export interface PaceLimits {
  /** The largest change of speed from one second to the next, in m/s. */
  changePerSecond: number;
  /** How far the speed may lie from the average before the last 400 m, as a part of it. */
  partOfAverage: number;
}

export interface PaceRequest {
  distanceM: number;
  targetSeconds: number;
  style: PacingStyle;
  seed: number;
  limits?: PaceLimits;
}

/** Where one simulated runner is at each moment. It is fixed before the start and never adapts to the runner. */
export interface PacePlan {
  readonly style: PacingStyle;
  /** How often the plan was drawn again because it broke a limit, from 0 to 20. */
  readonly redraws: number;
  /** True when no draw met the limits and the even style was used instead. */
  readonly fellBack: boolean;
  /** Metres from the line. Below 0 before the start, and beyond the distance after the finish. */
  distanceAt(seconds: number): number;
  /** In m/s. */
  speedAt(seconds: number): number;
  timeAt(metres: number): number;
}

const MOST_REDRAWS = 20;
const LAST_STRETCH_M = 400;
const KICK_RAMP_M = 120;
const normalLimits: PaceLimits = { changePerSecond: 0.3, partOfAverage: 0.15 };

/** Speed over the race, as a part of the average. */
const curves: Record<PacingStyle, (part: number) => number> = {
  even: (part) => 1 + 0.01 * Math.cos(2 * Math.PI * part),
  fading: (part) => 1.05 - 0.11 * part,
  strongFinish: (part) => 0.96 + 0.09 * part,
};

export function createPacePlan(request: PaceRequest): PacePlan {
  const limits = request.limits ?? normalLimits;
  for (let redraws = 0; redraws <= MOST_REDRAWS; redraws++) {
    const speeds = drawSpeeds(request, request.style, request.seed + redraws);
    if (meets(speeds, request, limits)) return planOf(speeds, request.style, redraws, false);
  }
  return planOf(drawSpeeds(request, 'even', request.seed), 'even', MOST_REDRAWS, true);
}

/** One speed for each second, scaled so that the distance is reached at the target time. */
function drawSpeeds(
  { distanceM, targetSeconds }: PaceRequest,
  style: PacingStyle,
  seed: number,
): Float64Array {
  const random = new SeededRandom(seed);
  const waves = Array.from({ length: 3 }, () => ({
    length: random.between(20, 180),
    phase: random.between(0, 2 * Math.PI),
  }));
  const kick = style === 'strongFinish' ? random.between(0.04, 0.1) : random.between(0, 0.04);
  const average = distanceM / targetSeconds;
  const speeds = Float64Array.from({ length: Math.ceil(targetSeconds) }, (_, second) => {
    const part = second / targetSeconds;
    const wave = waves.reduce(
      (sum, { length, phase }) => sum + 0.01 * Math.sin((2 * Math.PI * second) / length + phase),
      0,
    );
    const intoStretch = part * distanceM - (distanceM - LAST_STRETCH_M);
    const kicking = kick * Math.min(Math.max(intoStretch / KICK_RAMP_M, 0), 1);
    return average * curves[style](part) * (1 + wave + random.between(-0.005, 0.005) + kicking);
  });
  const lastPart = targetSeconds - (speeds.length - 1);
  const reached = speeds.reduce(
    (sum, speed, second) => sum + speed * (second === speeds.length - 1 ? lastPart : 1),
    0,
  );
  return speeds.map((speed) => (speed * distanceM) / reached);
}

function meets(
  speeds: Float64Array,
  { distanceM, targetSeconds }: PaceRequest,
  limits: PaceLimits,
): boolean {
  const average = distanceM / targetSeconds;
  let metres = 0;
  return speeds.every((speed, second) => {
    const change = Math.abs(speed - (speeds[second - 1] ?? speed));
    const apart = Math.abs(speed / average - 1);
    const early = metres < distanceM - LAST_STRETCH_M;
    metres += speed;
    return change <= limits.changePerSecond && (!early || apart <= limits.partOfAverage);
  });
}

function planOf(
  speeds: Float64Array,
  style: PacingStyle,
  redraws: number,
  fellBack: boolean,
): PacePlan {
  const metres = new Float64Array(speeds.length + 1);
  for (const [second, speed] of speeds.entries())
    metres[second + 1] = (metres[second] ?? 0) + speed;

  const speedAt = (seconds: number): number =>
    speeds[Math.min(Math.max(Math.floor(seconds), 0), speeds.length - 1)] ?? 0;

  /** The last whole second at which the runner had not passed this place, at most the last one of the table. */
  const secondBefore = (place: number): number => {
    let low = 0;
    let high = speeds.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if ((metres[middle] ?? 0) <= place) low = middle;
      else high = middle - 1;
    }
    return low;
  };

  return {
    style,
    redraws,
    fellBack,
    speedAt,
    distanceAt: (seconds) => {
      const second = Math.min(Math.max(Math.floor(seconds), 0), speeds.length - 1);
      return (metres[second] ?? 0) + (seconds - second) * speedAt(second);
    },
    timeAt: (place) => {
      const second = secondBefore(place);
      return second + (place - (metres[second] ?? 0)) / speedAt(second);
    },
  };
}
