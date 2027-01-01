import { describe, expect, it } from 'vitest';
import { straightCourse } from '../testing/straight-course';
import { CoursePath } from '../place/course-path';
import { otherSide, overHill, SHOTS, shotWish } from './shots';

const flat = new CoursePath(straightCourse({ length: 1000, rise: 0 }));
const climb = new CoursePath(straightCourse({ length: 1000, rise: 0.12 }));

/** Where a point of the world falls in the picture, from -1 to 1 in both directions. */
function inPicture(
  wish: ReturnType<typeof shotWish>,
  point: readonly [number, number, number],
  aspect: number,
): { x: number; y: number } {
  const [px, py, pz] = wish.position;
  const look = [wish.target[0] - px, wish.target[1] - py, wish.target[2] - pz] as const;
  const size = Math.hypot(...look);
  const f = look.map((v) => v / size) as [number, number, number];
  const side = [-f[2], 0, f[0]].map((v) => v / Math.hypot(f[0], f[2])) as [number, number, number];
  const up = [
    side[1] * f[2] - side[2] * f[1],
    side[2] * f[0] - side[0] * f[2],
    side[0] * f[1] - side[1] * f[0],
  ] as const;
  const to = [point[0] - px, point[1] - py, point[2] - pz] as const;
  const dot = (a: readonly number[], b: readonly number[]): number =>
    a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  const tall = Math.tan((wish.fieldOfView * Math.PI) / 360);
  return { x: dot(to, side) / dot(to, f) / (tall * aspect), y: dot(to, up) / dot(to, f) / tall };
}

describe('L2-059 the shots', () => {
  it('has the seven shots the director chooses from', () => {
    expect(SHOTS).toEqual(['chase', 'side', 'front', 'duel', 'ground', 'sky', 'finish']);
  });

  it.each([flat, climb])('keeps every camera above the ground (AC1)', (path) => {
    for (const shot of SHOTS) {
      const wish = shotWish(shot, {
        path,
        distance: 500,
        lateral: 0,
        height: 1.75,
        rival: { distance: 503, lateral: -0.7 },
        aspect: 16 / 9,
      });
      const near = path.nearest(wish.position[0], wish.position[2]);
      expect(wish.position[1] - path.at(near).y, shot).toBeGreaterThan(0.15);
    }
  });

  it.each(['chase', 'side', 'ground', 'sky', 'finish'] as const)(
    'shows head and feet in %s on a wide screen and a tall phone (AC6)',
    (shot) => {
      for (const aspect of [16 / 9, 9 / 19.5]) {
        const wish = shotWish(shot, {
          path: flat,
          distance: 500,
          lateral: 0,
          height: 1.75,
          rival: null,
          aspect,
        });
        const foot = flat.beside(500, 0);
        for (const rise of [0.02, 1.75]) {
          const seen = inPicture(wish, [foot.x, foot.y + rise, foot.z], aspect);
          expect(Math.abs(seen.x), `${shot} ${aspect} ${rise}`).toBeLessThan(0.97);
          expect(Math.abs(seen.y), `${shot} ${aspect} ${rise}`).toBeLessThan(0.99);
        }
      }
    },
  );

  it.each([
    [0.3, -0.5],
    [-0.3, 0.5],
  ])('films from the side where the next runner is not hidden (AC6)', (lateral, rivalLateral) => {
    const rival = { distance: 502.2, lateral: rivalLateral };
    for (const shot of ['chase', 'ground'] as const) {
      const wish = shotWish(shot, {
        path: flat,
        distance: 500,
        lateral,
        height: 1.75,
        rival,
        mirrored: otherSide(shot, lateral, rival),
        aspect: 16 / 9,
      });
      const you = flat.beside(500, lateral);
      const them = flat.beside(rival.distance, rival.lateral);
      const seen = (p: typeof you): number => inPicture(wish, [p.x, 1.4, p.z], 16 / 9).x;
      expect(Math.abs(seen(you) - seen(them)), shot).toBeGreaterThan(0.2);
    }
  });

  it.each([-0.5, 0.5])('keeps the rival of a Duel to one side, and the path open', (lateral) => {
    const rival = { distance: 504, lateral };
    const wish = shotWish('duel', {
      path: flat,
      distance: 500,
      lateral: 0,
      height: 1.75,
      rival,
      mirrored: otherSide('duel', 0, rival),
      aspect: 16 / 9,
    });
    const back = flat.beside(504, lateral);
    const x = inPicture(wish, [back.x, 1.3, back.z], 16 / 9).x * Math.sign(lateral);
    expect(x).toBeGreaterThan(0.25);
    expect(x).toBeLessThan(0.7);
  });

  it.each([
    [2, 0.3, -0.6],
    [3, -0.4, 0.5],
    [3, 0.1, 0.2],
    [5, 0.5, -0.3],
  ])(
    'shows both runners of a Duel apart, you near and the rival beyond (gap %s m)',
    (gap, lateral, beside) => {
      const rival = { distance: 500 + gap, lateral: beside };
      const mirrored = otherSide('duel', lateral, rival);
      const wish = shotWish('duel', {
        path: flat,
        distance: 500,
        lateral,
        height: 1.75,
        rival,
        mirrored,
        aspect: 16 / 9,
      });
      const seen = (metres: number, across: number): number => {
        const at = flat.beside(metres, across);
        return inPicture(wish, [at.x, 1.3, at.z], 16 / 9).x * (mirrored ? -1 : 1);
      };
      expect(seen(500, lateral)).toBeGreaterThan(-0.75);
      expect(seen(500, lateral)).toBeLessThan(-0.25);
      expect(seen(500 + gap, beside)).toBeGreaterThan(0.1);
      expect(seen(500 + gap, beside)).toBeLessThan(0.7);
    },
  );

  it.each([1, -1])('films Sky from the open side when a hill stands on the other (AC1)', (hill) => {
    const subject = {
      path: flat,
      distance: 500,
      lateral: 0,
      height: 1.75,
      rival: null,
      aspect: 16 / 9,
    };
    // Steep ground on one side, as high as the camera at 9 m from the path.
    const ground = (x: number): number => Math.max(x * hill, 0) * 0.9;
    const mirrored = overHill(subject, ground);
    const [x, y] = shotWish('sky', { ...subject, mirrored }).position;
    expect(mirrored).toBe(hill > 0);
    expect(y - ground(x)).toBeGreaterThan(5);
  });

  it('looks past the rival in a Duel, with the path ahead in view', () => {
    const wish = shotWish('duel', {
      path: flat,
      distance: 500,
      lateral: 0.3,
      height: 1.75,
      rival: { distance: 504, lateral: -0.6 },
      aspect: 16 / 9,
    });
    const rival = flat.beside(504, -0.6);
    const ahead = flat.beside(530, 0);
    expect(Math.abs(inPicture(wish, [rival.x, rival.y + 1.4, rival.z], 16 / 9).x)).toBeLessThan(1);
    expect(Math.abs(inPicture(wish, [ahead.x, ahead.y, ahead.z], 16 / 9).x)).toBeLessThan(0.6);
  });
});
