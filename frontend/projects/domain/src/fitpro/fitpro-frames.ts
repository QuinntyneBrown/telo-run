import { FITPRO_FACTS } from './fitpro-facts';

export type FitProMessage =
  { kind: 'heartRate'; bpm: number } | { kind: 'totals'; steps: number; calories: number };

/** `CD`, count of following bytes, group, `01`, command, payload length, payload. */
export function command(group: number, name: number, payload: ArrayLike<number> = []): Uint8Array {
  const length = payload.length;
  const count = length + 5;
  return Uint8Array.from([
    FITPRO_FACTS.header,
    count >> 8,
    count & 0xff,
    group,
    0x01,
    name,
    length >> 8,
    length & 0xff,
    ...Array.from(payload),
  ]);
}

export const heartRateCommand = (on: boolean): Uint8Array =>
  command(FITPRO_FACTS.group.settings, FITPRO_FACTS.heartRateSwitch, [on ? 1 : 0]);

export const stepsCommand = (): Uint8Array =>
  command(FITPRO_FACTS.group.activity, FITPRO_FACTS.realTimeSteps, [1]);

export const startUpCommands = (): Uint8Array[] =>
  FITPRO_FACTS.startUp.map(([group, name, payload]) => command(group, name, payload));

/** The reply the band expects for a frame it sent: its group and its whole length. */
export function acknowledgement(group: number, count = 0): Uint8Array {
  const length = count + 3;
  return Uint8Array.from([
    FITPRO_FACTS.ackHeader,
    0x00,
    0x05,
    group,
    0x01,
    (length >> 8) & 0xff,
    length & 0xff,
    0x01,
  ]);
}

/** Cuts a frame into writes of at most 20 bytes. */
export function pieces(frame: Uint8Array, size = 20): Uint8Array[] {
  const cut: Uint8Array[] = [];
  for (let start = 0; start < frame.length; start += size)
    cut.push(frame.slice(start, start + size));
  return cut;
}

/** Reads one whole frame. Anything unknown or malformed gives nothing. */
export function decode(frame: Uint8Array): FitProMessage | undefined {
  if (frame.length < 8 || frame[0] !== FITPRO_FACTS.header) return undefined;
  const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
  if (view.getUint16(1) !== frame.length - 3 || frame[3] !== FITPRO_FACTS.group.activity)
    return undefined;
  const { heartRateValue, measurement, dayTotals } = FITPRO_FACTS;
  if (frame[5] === measurement.command && frame.length >= measurement.offset + 2) {
    const bpm = view.getUint8(measurement.offset);
    // 0 means the sensor found no pulse.
    const plausible = bpm >= measurement.lowest && bpm <= measurement.highest;
    return plausible ? { kind: 'heartRate', bpm } : undefined;
  }
  if (frame[5] === heartRateValue.command && frame.length > heartRateValue.offset) {
    const bpm = view.getUint8(heartRateValue.offset);
    return bpm > 0 ? { kind: 'heartRate', bpm } : undefined;
  }
  if (frame[5] === dayTotals.command && frame.length >= dayTotals.caloriesOffset + 2)
    return {
      kind: 'totals',
      steps: view.getUint32(dayTotals.stepsOffset),
      calories: view.getUint16(dayTotals.caloriesOffset),
    };
  return undefined;
}
