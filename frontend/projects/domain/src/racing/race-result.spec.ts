// Acceptance Test
// Traces to: L2-047
// Description: the finish list, with projected times for those still on the course
import { RunEngine } from '../run/run-engine';
import { createField } from './create-field';
import { raceResult } from './race-result';

const field = createField(5000, { size: 3, level: 'steady' }, 42);
const finished = (speedKmh: number, end?: number) => {
  const engine = new RunEngine({ distanceM: 5000, speedKmh, field, body: null, year: 2026 });
  engine.start(0);
  if (end !== undefined) engine.end(end);
  return raceResult(engine.snapshot(3_600_000), field, 5000);
};

describe('raceResult', () => {
  it('projects the time of each runner still on the course from their plan (AC4)', () => {
    const result = finished(9);
    expect(result.map(({ place, kind, projected }) => [place, kind, projected])).toEqual([
      [1, 'simulated', false],
      [2, 'you', false],
      [3, 'simulated', true],
      [4, 'simulated', true],
    ]);
    expect(result[1]?.seconds).toBeCloseTo(2000, 6);
    expect(result[2]?.seconds).toBeCloseTo(field[1]?.plan.timeAt(5000) ?? 0, 9);
  });

  it('is empty for a race that was not finished (L2-034 AC2)', () => {
    expect(finished(9, 600_000)).toEqual([]);
  });
});
