// Acceptance Test
// Traces to: L2-012, L2-083
// Description: one point a second of running time, and where each metric came from
import { RunRecorder } from './run-recorder';

const moment = (runningMs: number, distanceM: number, speedKmh = 10) => ({
  runningMs,
  distanceM,
  speedKmh,
  inclinePercent: 1,
});
const none = { kind: 'none', reason: 'notConnected' } as const;
const live = { kind: 'live', bpm: 140, source: 'simulated', device: 'x' } as const;

describe('RunRecorder', () => {
  it('keeps one row a second, and always the last moment', () => {
    const recorder = new RunRecorder();
    recorder.note(moment(0, 0), none);
    recorder.note(moment(500, 1.389), none);
    recorder.note(moment(1000, 2.778), live);
    recorder.note(moment(1500, 4.167), live);
    const run = recorder.run('a', '2026-12-31T10:00:00.000Z');
    expect(run.rows).toEqual([
      [0, 0, 1000, 2, null, 'none'],
      [1000, 2778, 1000, 2, 140, 'simulated'],
      [1500, 4167, 1000, 2, 140, 'simulated'],
    ]);
    expect(run.run).toEqual({
      id: 'a',
      startedAt: '2026-12-31T10:00:00.000Z',
      distanceM: 4.167,
      runningMs: 1500,
      sources: { speed: ['estimated'], heartRate: ['simulated'] },
    });
  });

  it('is empty until the runner has moved', () => {
    const recorder = new RunRecorder();
    recorder.note(moment(0, 0), none);
    expect(recorder.moved).toBe(false);
  });
});
