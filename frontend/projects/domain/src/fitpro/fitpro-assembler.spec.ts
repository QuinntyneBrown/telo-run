// Acceptance Test
// Traces to: L2-020
// Description: notifications are joined into whole frames and bad ones are counted
import { FitProAssembler } from './fitpro-assembler';

const sample = [
  0xcd, 0x00, 0x11, 0x15, 0x01, 0x0e, 0x00, 0x0c, 0x2a, 0xf8, 0x00, 0x01, 0x00, 0x00, 0x31, 0x2c,
  0x62, 0x75, 0x54, 0x47,
];

describe('fitpro assembler', () => {
  it('joins a frame that arrives in pieces', () => {
    const assembler = new FitProAssembler();
    expect(assembler.push(Uint8Array.from(sample.slice(0, 2)))).toEqual([]);
    expect(assembler.push(Uint8Array.from(sample.slice(2, 9)))).toEqual([]);
    expect(assembler.push(Uint8Array.from(sample.slice(9)))).toEqual([Uint8Array.from(sample)]);
    expect(assembler.rejected).toBe(0);
  });

  it('returns two frames that arrive together', () => {
    const assembler = new FitProAssembler();
    expect(assembler.push(Uint8Array.from([...sample, ...sample]))).toHaveLength(2);
  });

  it('a malformed frame is counted, not shown', () => {
    const assembler = new FitProAssembler();
    expect(assembler.push(Uint8Array.from([0x00, 0x01, 0x02]))).toEqual([]);
    expect(assembler.rejected).toBe(1);
    // A length beyond 512 bytes can never be a frame.
    expect(assembler.push(Uint8Array.from([0xcd, 0xff, 0xff, 0x01]))).toEqual([]);
    expect(assembler.rejected).toBe(2);
    // A cut frame followed by a good one: the good one is still read.
    expect(assembler.push(Uint8Array.from(sample.slice(0, 7)))).toEqual([]);
    expect(assembler.push(Uint8Array.from(sample))).toEqual([Uint8Array.from(sample)]);
    expect(assembler.rejected).toBe(3);
  });
});
