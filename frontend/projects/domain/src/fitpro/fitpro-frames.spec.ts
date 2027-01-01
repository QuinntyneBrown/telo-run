// Acceptance Test
// Traces to: L2-020
// Description: FitPro frames are built and decoded by the documented layout
import { command, decode, heartRateCommand, pieces } from './fitpro-frames';

const hex = (text: string) => Uint8Array.from(text.split(' '), (byte) => parseInt(byte, 16));

describe('fitpro frames', () => {
  it('commands have the documented layout', () => {
    for (const length of [0, 1, 12, 40]) {
      const payload = Uint8Array.from({ length }, (_, index) => index);
      const frame = command(0x12, 0x18, payload);
      expect([...frame.slice(0, 8)]).toEqual([
        0xcd,
        0x00,
        length + 5,
        0x12,
        0x01,
        0x18,
        0x00,
        length,
      ]);
      expect([...frame.slice(8)]).toEqual([...payload]);
      const cut = pieces(frame);
      expect(cut.every((piece) => piece.length <= 20)).toBe(true);
      expect(cut.flatMap((piece) => [...piece])).toEqual([...frame]);
    }
  });

  it('turns heart rate on and off', () => {
    expect(heartRateCommand(true)).toEqual(hex('CD 00 06 12 01 18 00 01 01'));
    expect(heartRateCommand(false)).toEqual(hex('CD 00 06 12 01 18 00 01 00'));
  });

  it('the sample frame reads 71 bpm', () => {
    const frame = hex('CD 00 11 15 01 0E 00 0C 2A F8 00 01 00 00 31 2C 62 75 54 47');
    expect(decode(frame)).toEqual({ kind: 'heartRate', bpm: 71 });
  });

  it('day totals give steps and calories', () => {
    const frame = hex('CD 00 11 15 01 0C 00 0C 00 00 00 00 13 88 00 00 00 00 00 FA');
    expect(decode(frame)).toEqual({ kind: 'totals', steps: 5000, calories: 250 });
    expect(decode(frame.slice(0, 19))).toBeUndefined();
  });

  it('ignores a wrong header, length, group or command', () => {
    const good = hex('CD 00 11 15 01 0E 00 0C 2A F8 00 01 00 00 31 2C 62 75 54 47');
    const change = (index: number, value: number) => {
      const copy = good.slice();
      copy[index] = value;
      return copy;
    };
    expect(decode(change(0, 0xdc))).toBeUndefined();
    expect(decode(change(2, 0x20))).toBeUndefined();
    expect(decode(change(3, 0x16))).toBeUndefined();
    expect(decode(change(5, 0x77))).toBeUndefined();
    expect(decode(good.slice(0, 5))).toBeUndefined();
  });
});
