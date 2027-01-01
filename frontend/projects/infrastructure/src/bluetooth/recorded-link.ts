import { decode, FITPRO_FACTS, type DiagnosticRecording } from '@telo-run/domain';
import type { FitProLink } from './fitpro-band';

const readingOf = (data: Uint8Array): string => {
  const message = decode(data);
  if (message?.kind === 'heartRate') return `heartRate ${message.bpm} bpm`;
  if (message?.kind === 'totals') return `totals ${message.steps} steps ${message.calories} kcal`;
  return 'unknown';
};

/** The same link, with every byte in and out noted while recording is on (L2-009). */
export function recordedLink(
  link: FitProLink,
  recording: DiagnosticRecording,
  now: () => number,
): FitProLink {
  const note = (direction: 'in' | 'out', bytes: Uint8Array) =>
    recording.frame({
      ms: now(),
      direction,
      service: FITPRO_FACTS.service,
      characteristic:
        direction === 'in' ? FITPRO_FACTS.notifyCharacteristic : FITPRO_FACTS.writeCharacteristic,
      bytes,
      decoded: direction === 'in' ? readingOf(bytes) : 'sent',
    });
  return {
    get name() {
      return link.name;
    },
    connect: (onData, onLost) =>
      link.connect((data) => {
        note('in', data);
        onData(data);
      }, onLost),
    write: (data) => {
      note('out', data);
      return link.write(data);
    },
    close: () => link.close(),
  };
}
