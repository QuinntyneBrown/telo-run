// Acceptance Test
// Traces to: L2-035
// Description: a saved run opens again paused, with the same time and distance, and closed time counts as neither
import { replayRun } from './replay-run';
import { RunEngine } from './run-engine';

const engine = () =>
  new RunEngine({ distanceM: 5000, speedKmh: 12, field: [], body: null, year: 2027 });

it('gives the same run, paused, at any later moment', () => {
  const run = engine();
  replayRun(run, [{ atMs: 30_000, speedKmh: 6 }], 60_000, 1_000_000);
  const snapshot = run.snapshot(2_000_000);
  expect(snapshot.state).toBe('paused');
  expect(snapshot.runningMs).toBe(60_000);
  expect(snapshot.distanceM).toBeCloseTo(150, 6);
  expect(snapshot.speedKmh).toBe(6);
});
