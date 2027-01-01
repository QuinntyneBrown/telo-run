// Acceptance Test
// Traces to: L2-009
// Description: frames and notes are kept with their times, capped, and written as text
import { DiagnosticRecording } from './diagnostic-recording';

const frame = (ms: number) => ({
  ms,
  direction: 'in' as const,
  service: '6e400001',
  characteristic: '6e400003',
  bytes: Uint8Array.from([0xcd, 0x00, 0x0a]),
  decoded: 'unknown',
});

describe('diagnostic recording', () => {
  it('stores nothing until it is turned on', () => {
    const recording = new DiagnosticRecording();
    recording.frame(frame(1));
    expect(recording.count).toBe(0);
    recording.start();
    recording.frame(frame(2));
    recording.stop();
    recording.frame(frame(3));
    expect(recording.count).toBe(1);
  });

  it('writes time, direction, service, characteristic, bytes and the reading', () => {
    const recording = new DiagnosticRecording();
    recording.start();
    recording.frame({ ...frame(1234), decoded: 'heartRate 71' });
    recording.note(2000, 'band shows 72');
    expect(recording.text()).toBe(
      [
        'Telo Run diagnostic recording. It holds device names and heart rate data.',
        '1234\tin\t6e400001\t6e400003\tcd 00 0a\theartRate 71',
        '2000\tnote\tband shows 72',
        '',
      ].join('\n'),
    );
  });

  it('drops the oldest past 20,000 entries and says how many', () => {
    const recording = new DiagnosticRecording();
    recording.start();
    for (let index = 0; index < 20_005; index++) recording.frame(frame(index));
    expect(recording.count).toBe(20_000);
    expect(recording.text()).toContain('5 older entries were dropped');
    expect(recording.text()).not.toContain('\n4\tin');
  });

  it('drops the oldest past 3 MB', () => {
    const recording = new DiagnosticRecording();
    recording.start();
    for (let index = 0; index < 100; index++) recording.note(index, 'x'.repeat(100_000));
    expect(recording.text().length).toBeLessThanOrEqual(3_200_000);
    expect(recording.count).toBeLessThan(32);
  });
});
