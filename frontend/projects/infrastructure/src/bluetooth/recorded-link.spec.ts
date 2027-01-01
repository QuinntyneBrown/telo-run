// Acceptance Test
// Traces to: L2-009
// Description: every byte in and out of the band is recorded while recording is on
import { DiagnosticRecording, heartRateCommand } from '@telo-run/domain';
import { recordedLink } from './recorded-link';
import type { FitProLink } from './fitpro-band';

const sample = [
  0xcd, 0x00, 0x11, 0x15, 0x01, 0x0e, 0x00, 0x0c, 0x2a, 0xf8, 0x00, 0x01, 0x00, 0x00, 0x31, 0x2c,
  0x62, 0x75, 0x54, 0x47,
];

it('records both directions, with the reading of a frame', async () => {
  let receive: (data: Uint8Array) => void = () => undefined;
  const written: Uint8Array[] = [];
  const link: FitProLink = {
    name: 'Band',
    connect: async (onData) => {
      receive = onData;
      return { battery: undefined };
    },
    write: async (data) => void written.push(data),
    close: () => undefined,
  };
  const recording = new DiagnosticRecording();
  const heard: Uint8Array[] = [];
  const wrapped = recordedLink(link, recording, () => 7);
  await wrapped.connect(
    (data) => heard.push(data),
    () => undefined,
  );
  await wrapped.write(heartRateCommand(true));
  recording.start();
  receive(Uint8Array.from(sample));
  await wrapped.write(heartRateCommand(true));
  expect(heard).toHaveLength(1);
  expect(written).toHaveLength(2);
  expect(wrapped.name).toBe('Band');
  const lines = recording.text().trim().split('\n').slice(1);
  expect(lines).toEqual([
    expect.stringMatching(/^7\tin\t7e400001-.*\t7e400003-.*\tcd 00 11 .*\theartRate 71 bpm$/),
    expect.stringMatching(/^7\tout\t7e400001-.*\t7e400002-.*\tcd 00 06 12 01 18 00 01 01\tsent$/),
  ]);
});
