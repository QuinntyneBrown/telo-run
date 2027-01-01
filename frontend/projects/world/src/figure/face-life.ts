// What a runner's face does as they run. It follows from the strides they have run and who they are, never from a clock, so the
// same moment of a race always shows the same face.

/** Shares from 0 to 1, and where the eyes look in radians: `yaw` to the runner's left, `pitch` up. */
export interface FaceLife {
  readonly blink: number;
  readonly breathe: number;
  readonly effort: number;
  readonly yaw: number;
  readonly pitch: number;
}

/** A number from 0 to 1 for a runner and a count, always the same one. */
function chance(name: string, count: number): number {
  let h = 2166136261 ^ Math.imul(count + 1, 2654435761);
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const ease = (t: number): number => {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (3 - 2 * c);
};

/** One blink falls in every span of this many strides, somewhere in its first part. */
const BLINK_SPAN = 7.5;
/** A glance holds for about two seconds. */
const LOOK_SPAN = 2.8;

function look(name: string, span: number): readonly [number, number] {
  const away = chance(name, 9000 + span * 3);
  const side = chance(name, 9001 + span * 3) - 0.5;
  const high = chance(name, 9002 + span * 3);
  // Mostly the path some way ahead, now and then the view or another runner.
  return away < 0.72
    ? [side * 0.16, -0.03 - high * 0.1]
    : [side * 0.3 + Math.sign(side) * 0.17, high * 0.1 - 0.06];
}

/** The face after `strides` strides, counted from the start of the run. */
export function lifeAt(strides: number, name: string): FaceLife {
  const own = chance(name, 1) * 40;
  const at = strides + own;
  const span = Math.floor(at / BLINK_SPAN);
  const start = span * BLINK_SPAN + 0.2 + chance(name, 100 + span) * 4;
  // Shut in a fifteenth of a second, open again in twice that.
  const into = at - start;
  const blink = Math.min(ease(into / 0.1), 1 - ease((into - 0.14) / 0.2));
  const breath = 0.5 - 0.5 * Math.cos(Math.PI * (strides + chance(name, 2) * 2));
  const turn = Math.floor(at / LOOK_SPAN);
  const before = look(name, turn - 1);
  const now = look(name, turn);
  // Eyes jump, they do not glide.
  const jump = ease((at - turn * LOOK_SPAN) / 0.09);
  const work = 0.5 + 0.5 * Math.sin(at * 0.11) * Math.sin(at * 0.047 + 1);
  return {
    // Lids rest a little way down the eye, each runner's own way. Wide open, a face looks frightened.
    blink: Math.max(into < 0 ? 0 : blink, 0.08 + chance(name, 3) * 0.1),
    breathe: breath ** 1.4,
    effort: 0.25 + 0.6 * work,
    yaw: before[0] + (now[0] - before[0]) * jump,
    pitch: before[1] + (now[1] - before[1]) * jump,
  };
}
