import { describe, expect, it } from 'vitest';
import { straightCourse } from '../testing/straight-course';
import { CoursePath } from './course-path';

describe('L2-052 the path from the course file', () => {
  const path = new CoursePath(straightCourse({ length: 1000, rise: 0.1 }));

  it('puts north at -z, east at +x and height at y', () => {
    const at = path.at(100);
    expect([at.x, at.y, at.z].map((v) => Math.round(v * 100) / 100)).toEqual([0, 10, -100]);
  });

  it('measures gradient over 20 m', () => {
    expect(path.at(500).gradient).toBeCloseTo(0.1, 3);
  });

  it('puts a runner to the right of the middle at a positive lateral', () => {
    expect(path.beside(200, 0.8).x).toBeCloseTo(0.8, 3);
  });

  it('finds the nearest distance to a place', () => {
    expect(path.nearest(3, -412)).toBeCloseTo(412, 0);
  });
});
