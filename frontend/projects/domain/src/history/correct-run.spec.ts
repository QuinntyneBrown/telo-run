// Acceptance Test
// Traces to: L2-012
// Description: a run takes the console's distance, and undoing gives back exactly what was recorded
import { correctRun, undoCorrection } from './correct-run';

const run = {
  id: 'a',
  startedAt: '2027-01-01T10:00:00.000Z',
  distanceM: 5000,
  runningMs: 1_800_000,
  sources: { speed: ['entered'], heartRate: [] },
};

it('scales by what the console shows, over and over from the recording', () => {
  const corrected = correctRun(correctRun(run, 5100), 5200);
  expect(corrected).toMatchObject({ distanceM: 5200, correction: 1.04, recordedM: 5000 });
  expect(undoCorrection(corrected)).toEqual(run);
});
