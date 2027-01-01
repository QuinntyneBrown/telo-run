// Acceptance Test
// Traces to: L2-090
// Description: decoders take 10,000 random frames of 0 to 512 bytes without throwing
import { decodeHeartRate } from '../heart-rate/decode-heart-rate';
import { FitProAssembler } from './fitpro-assembler';
import { decode } from './fitpro-frames';

it('10,000 random frames never throw or give an impossible value', () => {
  let seed = 12345;
  const next = (limit: number) => (seed = (seed * 48271) % 2147483647) % limit;
  const assembler = new FitProAssembler();
  for (let index = 0; index < 10_000; index++) {
    const frame = Uint8Array.from({ length: next(513) }, () => next(256));
    // Half look like a real frame, so the field readers are reached.
    if (index % 2 && frame.length > 8) {
      frame.set([0xcd, (frame.length - 3) >> 8, (frame.length - 3) & 0xff, 0x15, 1]);
      frame[5] = index % 4 === 1 ? 0x0e : 0x0c;
    }
    const message = decode(frame);
    if (message?.kind === 'heartRate') expect(message.bpm).toBeLessThanOrEqual(255);
    for (const whole of assembler.push(frame)) expect(whole.length).toBeLessThanOrEqual(512);
    expect(() => decodeHeartRate(frame)).not.toThrow();
  }
});
