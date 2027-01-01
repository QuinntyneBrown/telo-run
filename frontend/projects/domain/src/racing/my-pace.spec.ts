// Acceptance Test
// Traces to: L2-037
// Description: "around my pace" comes from the best recent run, or else the latest
import { myFiveKSeconds } from './my-pace';

const run = (startedAt: string, distanceM: number, minutes: number) => ({
  startedAt,
  distanceM,
  runningMs: minutes * 60_000,
});
const today = new Date('2027-01-01T12:00:00Z');

it('takes the best of the last 90 days, scaled to 5 km', () => {
  const runs = [run('2026-12-01T10:00:00Z', 5000, 30), run('2026-12-20T10:00:00Z', 5000, 33)];
  expect(myFiveKSeconds(runs, today)).toBe(1800);
});

it('takes the latest run when none is recent, and none below 1 km', () => {
  const runs = [run('2026-01-01T10:00:00Z', 5000, 25), run('2026-06-01T10:00:00Z', 5000, 40)];
  expect(myFiveKSeconds(runs, today)).toBe(2400);
  expect(myFiveKSeconds([run('2026-12-31T10:00:00Z', 900, 5)], today)).toBeNull();
});
