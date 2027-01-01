// Acceptance Test
// Traces to: L2-020, L2-017, L2-008
// Description: the FitPro driver connects, streams, asks again, reconnects and disconnects through the gate
import {
  command,
  FITPRO_FACTS,
  heartRateCommand,
  stepsCommand,
  type Reading,
} from '@telo-run/domain';
import { ManualClock } from '../clock/manual-clock';
import { FitProBand, type FitProLink } from './fitpro-band';

const sample = [
  0xcd, 0x00, 0x11, 0x15, 0x01, 0x0e, 0x00, 0x0c, 0x2a, 0xf8, 0x00, 0x01, 0x00, 0x00, 0x31, 0x2c,
  0x62, 0x75, 0x54, 0x47,
];

const flush = async () => {
  for (let index = 0; index < 200; index++) await Promise.resolve();
};

class FakeLink implements FitProLink {
  readonly name: string | undefined = 'Band\u0000 X';
  readonly writes: number[][] = [];
  open = false;
  opens = 0;
  failOpen = false;
  battery: number | undefined = 90;
  private notify: (data: Uint8Array) => void = () => undefined;
  private lost: () => void = () => undefined;

  async connect(onData: (data: Uint8Array) => void, onLost: () => void) {
    this.opens++;
    if (this.failOpen) throw new Error('out of range');
    this.notify = onData;
    this.lost = onLost;
    this.open = true;
    return { battery: this.battery };
  }

  async write(data: Uint8Array) {
    this.writes.push([...data]);
  }

  close() {
    this.open = false;
  }

  receive(data: number[]) {
    this.notify(Uint8Array.from(data));
  }

  drop() {
    this.open = false;
    this.lost();
  }
}

function setup(chosen = true) {
  const clock = new ManualClock();
  const link = new FakeLink();
  const band = new FitProBand(clock, async () => (chosen ? link : null));
  const rates: Reading<number>[] = [];
  band.heartRate.subscribe((reading) => rates.push(reading));
  const pass = async (ms: number) => {
    for (let passed = 0; passed < ms; passed += 1000) {
      clock.pass(1000);
      await flush();
    }
  };
  return { clock, link, band, rates, pass };
}

const on = [...heartRateCommand(true)];
const off = [...heartRateCommand(false)];
const heartRateOnWrites = (writes: number[][]) =>
  writes.filter((write) => write.join() === on.join()).length;

describe('FitProBand', () => {
  it('turns heart rate on when connected and off when disconnected', async () => {
    const { band, link } = setup();
    const result = await band.connect();
    expect(result).toEqual({ kind: 'connected' });
    expect(band.state()).toBe('connected');
    expect(band.name).toBe('Band X');
    expect(band.battery()).toEqual({ kind: 'level', percent: 90 });
    await flush();
    expect(link.writes).toEqual([on, [...stepsCommand()]]);
    band.disconnect();
    await flush();
    expect(link.writes.at(-1)).toEqual(off);
    expect(link.open).toBe(false);
    expect(band.state()).toBe('notConnected');
  });

  it('delivers real readings and acknowledges each frame', async () => {
    const { band, link, rates } = setup();
    await band.connect();
    link.receive(sample);
    await flush();
    expect(rates).toEqual([{ value: 71, at: 0, device: 'Band X', simulated: false }]);
    expect(link.writes.at(-1)).toEqual([0xdc, 0, 5, 0x15, 1, 0, 20, 1]);
  });

  it('ignores a frame it does not understand', async () => {
    const { band, link, rates } = setup();
    await band.connect();
    link.receive([1, 2, 3]);
    link.receive([...command(0x1a, 0x10, [1])]);
    await flush();
    expect(rates).toHaveLength(0);
    expect(band.state()).toBe('connected');
  });

  it('asks again after 30 seconds of silence, once every 30 seconds', async () => {
    const { band, link, pass } = setup();
    await band.connect();
    await pass(29_000);
    expect(heartRateOnWrites(link.writes)).toBe(1);
    await pass(1_000);
    expect(heartRateOnWrites(link.writes)).toBe(2);
    // A silent band also gets the documented start-up requests, once.
    expect(link.writes.some((write) => write[3] === FITPRO_FACTS.group.information)).toBe(true);
    await pass(60_000);
    expect(heartRateOnWrites(link.writes)).toBe(4);
    const startUps = link.writes.filter((write) => write[3] === 0x20);
    expect(startUps).toHaveLength(1);
  });

  it('says cancelled when no device is chosen', async () => {
    const { band } = setup(false);
    expect(await band.connect()).toEqual({ kind: 'cancelled' });
    expect(band.state()).toBe('notConnected');
  });

  it('says there was no answer after trying for 45 seconds', async () => {
    const { band, link, pass } = setup();
    link.failOpen = true;
    const answer = band.connect();
    await pass(44_000);
    expect(band.state()).toBe('connecting');
    await pass(2000);
    expect(await answer).toEqual({ kind: 'noAnswer' });
    expect(band.state()).toBe('failed');
  });

  it('connects to a band that can be found only on a later try', async () => {
    const { band, link, pass } = setup();
    link.failOpen = true;
    const answer = band.connect();
    await pass(10_000);
    link.failOpen = false;
    await pass(2000);
    expect(await answer).toEqual({ kind: 'connected' });
  });

  it('reconnects by itself after 1, 2, 4, 8 and 15 seconds, and stops trying when told', async () => {
    const { band, link, pass, rates } = setup();
    await band.connect();
    link.failOpen = true;
    link.drop();
    expect(band.state()).toBe('reconnecting');
    await pass(1_000);
    expect(link.opens).toBe(2);
    await pass(2_000);
    expect(link.opens).toBe(3);
    await pass(4_000);
    expect(link.opens).toBe(4);
    link.failOpen = false;
    await pass(8_000);
    expect(link.opens).toBe(5);
    expect(band.state()).toBe('connected');
    link.receive(sample);
    expect(rates).toHaveLength(1);

    link.failOpen = true;
    link.drop();
    band.disconnect();
    const opens = link.opens;
    await pass(60_000);
    expect(link.opens).toBe(opens);
    expect(band.state()).toBe('notConnected');
  });

  it('gives up after two minutes outside a run', async () => {
    const { band, link, pass } = setup();
    await band.connect();
    link.failOpen = true;
    link.drop();
    await pass(121_000);
    expect(band.state()).toBe('failed');
    const opens = link.opens;
    await pass(60_000);
    expect(link.opens).toBe(opens);
  });

  // The owner's band measures once for each request, and hangs up every few seconds.
  const measured = [
    0xcd, 0x00, 0x0f, 0x15, 0x01, 0x04, 0x00, 0x0a, 0x32, 0x8f, 0x00, 0x01, 0x00, 0x00, 0xa0, 0x00,
    72, 0x01,
  ];

  it('asks for the next reading as soon as one arrives', async () => {
    const { band, link, rates } = setup();
    await band.connect();
    link.receive(measured);
    await flush();
    expect(rates.map(({ value }) => value)).toEqual([72]);
    expect(heartRateOnWrites(link.writes)).toBe(2);
  });

  it('reconnects at once, without a fuss, when a band that was sending hangs up', async () => {
    const { band, link } = setup();
    await band.connect();
    link.receive(measured);
    await flush();
    link.drop();
    expect(band.state()).toBe('connected');
    await flush();
    expect(link.opens).toBe(2);
    expect(band.state()).toBe('connected');
  });

  it('asks for the steps again when the band has not counted for 4 seconds', async () => {
    const { band, link, pass } = setup();
    await band.connect();
    await flush();
    const asked = () =>
      link.writes.filter((write) => write.join() === [...stepsCommand()].join()).length;
    expect(asked()).toBe(1);
    await pass(4000);
    expect(asked()).toBe(2);
  });

  it('leaves no timer behind', async () => {
    const { band, clock } = setup();
    await band.connect();
    band.disconnect();
    await flush();
    expect(clock.running).toBe(0);
  });
});
