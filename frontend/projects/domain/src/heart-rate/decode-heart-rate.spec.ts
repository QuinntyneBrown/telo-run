// Acceptance Test
// Traces to: L2-018
// Description: standard Heart Rate Measurement frames are read
import { decodeHeartRate } from './decode-heart-rate';

const bytes = (...values: number[]) => Uint8Array.from(values);

describe('heart rate measurement', () => {
  it('reads 8 and 16 bit values', () => {
    expect(decodeHeartRate(bytes(0x00, 0x8e))).toEqual({ bpm: 142, noSkinContact: false });
    expect(decodeHeartRate(bytes(0x01, 0x2c, 0x01))).toEqual({ bpm: 300, noSkinContact: false });
  });

  it('reports a contact that is supported and not detected', () => {
    expect(decodeHeartRate(bytes(0b100, 80))?.noSkinContact).toBe(true);
    expect(decodeHeartRate(bytes(0b110, 80))?.noSkinContact).toBe(false);
    expect(decodeHeartRate(bytes(0b010, 80))?.noSkinContact).toBe(false);
  });

  it('never throws on short or long frames', () => {
    for (let length = 0; length <= 512; length++)
      expect(() => decodeHeartRate(new Uint8Array(length).fill(1))).not.toThrow();
    expect(decodeHeartRate(bytes())).toBeUndefined();
    expect(decodeHeartRate(bytes(0x00))).toBeUndefined();
    expect(decodeHeartRate(bytes(0x01, 0x2c))).toBeUndefined();
  });
});
