// Acceptance Test
// Traces to: L2-024, L2-025
// Description: the simulated band connects, streams and fails like a real one, and marks every value as simulated
import type { BandTotals, Reading } from '@telo-run/domain';
import { ManualClock } from '../clock/manual-clock';
import { SimulatedBand } from './simulated-band';

function setup() {
  const clock = new ManualClock();
  const effort = { speedKmh: 0, inclinePercent: 0 };
  const band = new SimulatedBand(clock, { effort: () => effort });
  const rates: Reading<number>[] = [];
  const totals: Reading<BandTotals>[] = [];
  band.heartRate.subscribe((reading) => rates.push(reading));
  band.totals.subscribe((reading) => totals.push(reading));
  const connect = async () => {
    const result = band.connect();
    clock.pass(1000);
    await result;
  };
  return { clock, effort, band, rates, totals, connect };
}
const last = (rates: readonly Reading<number>[]) => rates.at(-1)?.value ?? 0;

describe('SimulatedBand', () => {
  it('connects like a real band, then streams once a second (AC1)', async () => {
    const { clock, band, rates, totals } = setup();
    expect(band.state()).toBe('notConnected');
    const result = band.connect();
    expect(band.state()).toBe('connecting');
    clock.pass(1000);
    await expect(result).resolves.toEqual({ kind: 'connected' });
    expect(band.state()).toBe('connected');
    clock.pass(5000);
    expect(rates).toHaveLength(5);
    expect(totals).toHaveLength(5);
  });

  it('marks every value as simulated (L2-025)', async () => {
    const { clock, rates, totals, connect } = setup();
    await connect();
    clock.pass(3000);
    expect([...rates, ...totals].every(({ simulated }) => simulated)).toBe(true);
    expect(rates[0]?.device).toBe('Simulated band');
  });

  it('raises the heart rate smoothly to a believable value, and lowers it after a stop (AC2, AC3)', async () => {
    const { clock, effort, rates, connect } = setup();
    await connect();
    clock.pass(60_000);
    expect(last(rates)).toBeGreaterThanOrEqual(55);
    expect(last(rates)).toBeLessThanOrEqual(80);
    effort.speedKmh = 10;
    clock.pass(180_000);
    for (const [index, { value }] of rates.entries())
      if (index) expect(value - (rates[index - 1]?.value ?? 0)).toBeLessThanOrEqual(3);
    const top = last(rates);
    expect(top).toBeGreaterThanOrEqual(120);
    expect(top).toBeLessThanOrEqual(170);
    effort.speedKmh = 0;
    clock.pass(120_000);
    expect(last(rates)).toBeLessThanOrEqual(top - 15);
  });

  it('drops out and comes back, with totals that never fall (AC5, AC6)', async () => {
    const { clock, effort, band, rates, totals, connect } = setup();
    effort.speedKmh = 10;
    await connect();
    clock.pass(60_000);
    const before = { rates: rates.length, steps: totals.at(-1)?.value.steps ?? 0 };
    band.controls.dropOut();
    expect(band.state()).toBe('reconnecting');
    clock.pass(10_000);
    expect(rates).toHaveLength(before.rates);
    band.controls.reconnect();
    expect(band.state()).toBe('connected');
    clock.pass(1000);
    expect(rates).toHaveLength(before.rates + 1);
    expect(totals.at(-1)?.value.steps).toBeGreaterThanOrEqual(before.steps);
  });

  it('loses skin contact without losing the connection (AC5)', async () => {
    const { clock, band, rates, connect } = setup();
    await connect();
    band.controls.loseContact();
    clock.pass(5000);
    expect(rates).toHaveLength(0);
    expect(band.state()).toBe('connected');
    band.controls.regainContact();
    clock.pass(1000);
    expect(rates).toHaveLength(1);
  });

  it('has a battery that falls by 1 % in 10 minutes from a chosen level (AC5)', async () => {
    const { clock, band, connect } = setup();
    await connect();
    expect(band.battery()).toEqual({ kind: 'level', percent: 80 });
    band.controls.battery(12);
    clock.pass(600_000);
    expect(band.battery()).toEqual({ kind: 'level', percent: 11 });
  });

  it('stops everything when it is disconnected, also while connecting', async () => {
    const { clock, band, rates } = setup();
    const result = band.connect();
    band.disconnect();
    await expect(result).resolves.toEqual({ kind: 'cancelled' });
    clock.pass(5000);
    expect(band.state()).toBe('notConnected');
    expect(rates).toHaveLength(0);
    expect(clock.running).toBe(0);
  });
});
