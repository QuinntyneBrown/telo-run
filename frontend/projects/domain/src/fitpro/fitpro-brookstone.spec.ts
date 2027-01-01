// Acceptance Test
// Traces to: L2-020
// Description: the heart rate message of the owner's Brookstone band, laid out as read from it, with made-up values
import { decode } from './fitpro-frames';

const frame = (bpm: number) =>
  Uint8Array.from([
    0xcd,
    0x00,
    0x0f,
    0x15,
    0x01,
    0x04,
    0x00,
    0x0a,
    0x32,
    0x8f,
    0x00,
    0x01,
    0x00,
    0x00,
    0xa0,
    0x00,
    bpm,
    0x01,
  ]);

it('reads the heart rate from command 04, and nothing when the sensor found no pulse', () => {
  expect(decode(frame(72))).toEqual({ kind: 'heartRate', bpm: 72 });
  expect(decode(frame(0))).toBeUndefined();
});
