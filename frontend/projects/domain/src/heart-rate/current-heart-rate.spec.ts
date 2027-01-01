// Acceptance Test
// Traces to: L2-022, L2-025, L2-027
// Description: only a valid, fresh reading is shown, with its source
import { currentHeartRate } from './current-heart-rate';

const reading = { value: 131, at: 1000, device: 'Simulated band', simulated: true };

describe('currentHeartRate', () => {
  it('shows a fresh reading and says that it is simulated', () => {
    expect(currentHeartRate('connected', reading, 2000)).toEqual({
      kind: 'live',
      bpm: 131,
      source: 'simulated',
      device: 'Simulated band',
    });
    expect(currentHeartRate('connected', { ...reading, simulated: false }, 2000)).toMatchObject({
      source: 'measured',
    });
  });

  it('never shows a value outside 30 to 240 bpm (L2-022 AC1)', () => {
    for (const value of [29, 241, Number.NaN])
      expect(currentHeartRate('connected', { ...reading, value }, 1000).kind).toBe('none');
  });

  it('loses the signal after 30 seconds without a reading (L2-022 AC2)', () => {
    expect(currentHeartRate('connected', reading, 31_000).kind).toBe('live');
    expect(currentHeartRate('connected', reading, 31_001)).toEqual({
      kind: 'none',
      reason: 'signalLost',
    });
  });

  it('says why there is no value', () => {
    expect(currentHeartRate('notConnected', reading, 1000)).toMatchObject({
      reason: 'notConnected',
    });
    expect(currentHeartRate('failed', null, 1000)).toMatchObject({ reason: 'notConnected' });
    expect(currentHeartRate('connecting', null, 1000)).toMatchObject({ reason: 'waiting' });
    expect(currentHeartRate('connected', null, 1000)).toMatchObject({ reason: 'waiting' });
    expect(currentHeartRate('reconnecting', reading, 1000)).toMatchObject({ reason: 'signalLost' });
  });
});
