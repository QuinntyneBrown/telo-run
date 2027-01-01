// Where the camera stands for each of the director's shots. The figures come from the approved camera study
// (docs/design-rounds/runner-and-cameras) and are metres ahead of the runner, right of them and above the path.
import type { CoursePath } from '../place/course-path';

export type Shot = 'chase' | 'side' | 'front' | 'duel' | 'ground' | 'sky' | 'finish';
export const SHOTS: readonly Shot[] = ['chase', 'side', 'front', 'duel', 'ground', 'sky', 'finish'];

export interface ShotSubject {
  readonly path: CoursePath;
  readonly distance: number;
  /** Metres right of the path's middle. */
  readonly lateral: number;
  readonly height: number;
  readonly rival: { readonly distance: number; readonly lateral: number } | null;
  /** Stand on the other side of the runner than usual. */
  readonly mirrored?: boolean;
  /** Width of the picture over its height. */
  readonly aspect: number;
}
export type Point = readonly [number, number, number];
export interface CameraWish {
  readonly position: Point;
  readonly target: Point;
  /** From top to bottom, in degrees. */
  readonly fieldOfView: number;
}

interface Frame {
  readonly ahead: number;
  readonly right: number;
  readonly up: number;
  readonly lookAhead: number;
  readonly lookRight: number;
  readonly lookUp: number;
  /** Millimetres of lens on a picture 36 mm wide and 16:9. */
  readonly lens: number;
  /** Whether head and feet must both be in the picture (L2-059 AC6). */
  readonly whole: boolean;
}

const FRAMES: Record<Shot, Frame> = {
  chase: {
    ahead: -3.3,
    right: 0.8,
    up: 1.25,
    lookAhead: 5,
    lookRight: -0.14,
    lookUp: 0.98,
    lens: 27,
    whole: true,
  },
  side: {
    ahead: 1.35,
    right: 4.9,
    up: 1.0,
    lookAhead: 0.35,
    lookRight: 0,
    lookUp: 0.95,
    lens: 40,
    whole: true,
  },
  front: {
    ahead: 4.7,
    right: 0.85,
    up: 0.85,
    lookAhead: -0.4,
    lookRight: -0.18,
    lookUp: 1.02,
    lens: 38,
    whole: false,
  },
  duel: {
    ahead: -2.15,
    right: 0.5,
    up: 1.5,
    lookAhead: 7,
    lookRight: 2.1,
    lookUp: 1.1,
    lens: 27,
    whole: false,
  },
  ground: {
    ahead: -2.1,
    right: 0.62,
    up: 0.24,
    lookAhead: 2.5,
    lookRight: -0.3,
    lookUp: 1.0,
    lens: 20,
    whole: true,
  },
  sky: {
    ahead: -9.5,
    right: 9.5,
    up: 7.8,
    lookAhead: 6.5,
    lookRight: -1.5,
    lookUp: 0.3,
    lens: 30,
    whole: true,
  },
  finish: {
    ahead: 10.8,
    right: 1.15,
    up: 1.1,
    lookAhead: 0.5,
    lookRight: 0.1,
    lookUp: 1.0,
    lens: 68,
    whole: true,
  },
};
const WIDE = 16 / 9;
/** How much of the picture, from its middle to its edge, head and feet may reach. */
const EDGE = 0.94;

/** Whether a shot should be filmed from the other side, so that the next runner ahead is seen beside you and not behind you. */
export function otherSide(
  shot: Shot,
  lateral: number,
  rival: { readonly lateral: number } | null,
): boolean {
  if (!rival) return false;
  if (shot === 'duel') return rival.lateral > 0;
  return (shot === 'chase' || shot === 'ground') && rival.lateral < lateral;
}

/** Where the camera would like to be. It steps back until the whole runner is in the picture, whatever its shape. */
export function shotWish(shot: Shot, subject: ShotSubject): CameraWish {
  const usual = FRAMES[shot];
  const f = subject.mirrored
    ? { ...usual, right: -usual.right, lookRight: -usual.lookRight }
    : usual;
  const about = shot === 'duel' && subject.rival ? subject.rival : subject;
  const fieldOfView = (360 / Math.PI) * Math.atan(18 / f.lens / WIDE);
  let wish = place(f, 1, about, subject.path, fieldOfView);
  for (let back = 1.05; f.whole && back < 2.6 && !fits(wish, subject); back += 0.05)
    wish = place(f, back, about, subject.path, fieldOfView);
  return wish;
}

function place(
  f: Frame,
  back: number,
  about: { distance: number; lateral: number },
  path: CoursePath,
  fieldOfView: number,
): CameraWish {
  const stand = about.distance + f.ahead * back;
  const look = path.beside(about.distance + f.lookAhead, about.lateral + f.lookRight);
  const at = path.beside(stand, about.lateral + f.right * back);
  return {
    position: [at.x, at.y + f.up * Math.sqrt(back), at.z],
    target: [look.x, look.y + f.lookUp, look.z],
    fieldOfView,
  };
}

function fits(wish: CameraWish, subject: ShotSubject): boolean {
  const foot = subject.path.beside(subject.distance, subject.lateral);
  return [0, subject.height + 0.05].every((rise) => {
    const seen = project(wish, [foot.x, foot.y + rise, foot.z], subject.aspect);
    return seen !== null && Math.abs(seen.x) < EDGE && Math.abs(seen.y) < EDGE;
  });
}

/** Where a place falls in the picture, from -1 to 1 each way, or null behind the camera. */
export function project(
  wish: CameraWish,
  point: Point,
  aspect: number,
): { x: number; y: number } | null {
  const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a: Point): Point => {
    const size = Math.hypot(...a) || 1;
    return [a[0] / size, a[1] / size, a[2] / size];
  };
  const ahead = unit(sub(wish.target, wish.position));
  const right = unit([-ahead[2], 0, ahead[0]]);
  const up: Point = [
    right[1] * ahead[2] - right[2] * ahead[1],
    right[2] * ahead[0] - right[0] * ahead[2],
    right[0] * ahead[1] - right[1] * ahead[0],
  ];
  const to = sub(point, wish.position);
  const depth = dot(to, ahead);
  if (depth <= 0.05) return null;
  const tall = Math.tan((wish.fieldOfView * Math.PI) / 360) * depth;
  return { x: dot(to, right) / (tall * aspect), y: dot(to, up) / tall };
}
