// Acceptance Test
// Traces to: L2-017
// Description: only listed frames reach one characteristic
import { FITPRO_FACTS } from './fitpro-facts';
import { acknowledgement, heartRateCommand } from './fitpro-frames';
import { gate } from './fitpro-command-gate';

const write = FITPRO_FACTS.writeCharacteristic;

describe('fitpro command gate', () => {
  it('allows the listed frames on the write characteristic', () => {
    for (const frame of [heartRateCommand(true), heartRateCommand(false), acknowledgement(0x15)])
      expect(gate(write, frame)).toBe('allowed');
  });

  it('refuses every other characteristic', () => {
    for (const other of [FITPRO_FACTS.notifyCharacteristic, '00010203-0405-0607-0809-0a0b0c0d2b12'])
      expect(gate(other, heartRateCommand(true))).toBe('refused');
  });

  it('refuses random and altered frames', () => {
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let index = 0; index < 1000; index++) {
      const frame = Uint8Array.from({ length: 1 + (next() % 20) }, () => next() % 256);
      expect(gate(write, frame)).toBe('refused');
    }
    const altered = heartRateCommand(true).slice();
    altered[5] = 0x19;
    expect(gate(write, altered)).toBe('refused');
    expect(gate(write, Uint8Array.from([...heartRateCommand(true), 0]))).toBe('refused');
  });
});
