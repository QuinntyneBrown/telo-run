import { FITPRO_FACTS } from './fitpro-facts';
import { heartRateCommand, startUpCommands, stepsCommand } from './fitpro-frames';

export type GateAnswer = 'allowed' | 'refused';

const listed = [
  heartRateCommand(true),
  heartRateCommand(false),
  stepsCommand(),
  ...startUpCommands(),
];
const groups: readonly number[] = Object.values(FITPRO_FACTS.group);

const same = (left: Uint8Array, right: Uint8Array): boolean =>
  left.length === right.length && left.every((byte, index) => byte === right[index]);

const isAcknowledgement = (frame: Uint8Array): boolean =>
  frame.length === 8 &&
  frame[0] === FITPRO_FACTS.ackHeader &&
  frame[1] === 0 &&
  frame[2] === 5 &&
  groups.includes(frame[3] ?? -1) &&
  frame[4] === 1 &&
  frame[7] === 1;

/** The single door to the band: one characteristic and the documented frames only (L2-017). */
export function gate(characteristic: string, frame: Uint8Array): GateAnswer {
  if (characteristic.toLowerCase() !== FITPRO_FACTS.writeCharacteristic) return 'refused';
  return listed.some((known) => same(known, frame)) || isAcknowledgement(frame)
    ? 'allowed'
    : 'refused';
}
