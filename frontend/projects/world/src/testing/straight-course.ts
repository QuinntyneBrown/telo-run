import type { Course } from '../place/course-path';

/** A course that runs due north at one gradient, for tests of everything that only needs a path. */
export function straightCourse({ length, rise }: { length: number; rise: number }): Course {
  const points = Array.from({ length: length / 4 + 1 }, (_, i) => ({
    d: i * 4,
    x: 0,
    y: i * 4,
    z: i * 4 * rise,
  }));
  return {
    version: 1,
    id: 'test',
    name: 'Test path',
    country: 'Nowhere',
    lapMetres: length,
    climbMetres: length * rise,
    points,
    sections: [],
    attribution: '',
  };
}
