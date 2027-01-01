// The path of the course as the scene needs it: metres along it in, a place in the scene out.
// The course file has x east, y north and z up. The scene has x east, y up and z south.

/** The course file's shape (docs/detailed-designs/course/build-the-course-data). */
export interface Course {
  readonly version: 1;
  readonly id: string;
  readonly name: string;
  readonly country: string;
  readonly lapMetres: number;
  readonly climbMetres: number;
  readonly points: readonly {
    readonly d: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
  }[];
  readonly sections: readonly {
    readonly from: number;
    readonly to: number;
    readonly name: string;
    readonly file: string;
  }[];
  readonly attribution: string;
}

export interface PathPlace {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Turn about the vertical that faces local -z along the path. */
  readonly heading: number;
  /** Metres of rise for each metre ahead. */
  readonly gradient: number;
}

/** Gradient is read over this many metres. */
const SPAN = 20;

export class CoursePath {
  constructor(readonly course: Course) {}

  get length(): number {
    return this.course.lapMetres;
  }

  at(distance: number): PathPlace {
    const here = this.point(distance);
    const before = this.point(distance - SPAN / 2);
    const after = this.point(distance + SPAN / 2);
    const near = this.point(distance - 1.5);
    const next = this.point(distance + 1.5);
    const flat = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    return {
      x: here.x,
      y: here.z,
      z: -here.y,
      heading: Math.atan2(-(next.x - near.x), next.y - near.y),
      gradient: (after.z - before.z) / flat,
    };
  }

  /** The same place, `lateral` metres to the right of the path's middle. */
  beside(distance: number, lateral: number): PathPlace {
    const at = this.at(distance);
    return {
      ...at,
      x: at.x + Math.cos(at.heading) * lateral,
      z: at.z - Math.sin(at.heading) * lateral,
    };
  }

  /** The distance along the path that is closest to a place in the scene. */
  nearest(x: number, z: number): number {
    let best = 0;
    let least = Infinity;
    for (const p of this.course.points) {
      const away = (p.x - x) ** 2 + (-p.y - z) ** 2;
      if (away < least) {
        least = away;
        best = p.d;
      }
    }
    let step = 2;
    while (step > 0.01) {
      for (const d of [best - step, best + step]) {
        const p = this.point(d);
        const away = (p.x - x) ** 2 + (-p.y - z) ** 2;
        if (away < least) {
          least = away;
          best = d;
        }
      }
      step /= 2;
    }
    return best;
  }

  private point(distance: number): { x: number; y: number; z: number } {
    const points = this.course.points;
    const first = points[0]!;
    const last = points[points.length - 1]!;
    const closed = Math.hypot(first.x - last.x, first.y - last.y) < 12;
    const lap = this.course.lapMetres;
    const d = closed ? ((distance % lap) + lap) % lap : Math.min(Math.max(distance, 0), last.d);
    let low = 0;
    let high = points.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (points[middle]!.d <= d) low = middle;
      else high = middle;
    }
    const a = points[low]!;
    const b = points[high]!;
    const t = Math.min(Math.max((d - a.d) / (b.d - a.d || 1), 0), 1);
    // A curve through the four nearest points, so a runner never turns a corner.
    const wrap = (i: number): (typeof points)[number] =>
      points[
        closed
          ? (i + points.length - 1) % (points.length - 1)
          : Math.min(Math.max(i, 0), points.length - 1)
      ]!;
    const before = wrap(low - 1);
    const after = wrap(high + 1);
    const through = (p0: number, p1: number, p2: number, p3: number): number =>
      p1 +
      0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    return {
      x: through(before.x, a.x, b.x, after.x),
      y: through(before.y, a.y, b.y, after.y),
      z: through(before.z, a.z, b.z, after.z),
    };
  }
}
