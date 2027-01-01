// Acceptance Test
// Traces to: L2-018, L2-017
// Description: a standard monitor streams, says when skin contact is lost, and is never written to
import type { Reading } from '@telo-run/domain';
import { ManualClock } from '../clock/manual-clock';
import { HeartRateMonitorDriver, type MonitorLink } from './heart-rate-monitor-driver';

const flush = async () => {
  for (let index = 0; index < 200; index++) await Promise.resolve();
};

function setup() {
  const clock = new ManualClock();
  const state = { open: 0, closed: 0 };
  let send: (data: Uint8Array) => void = () => undefined;
  let drop: () => void = () => undefined;
  const link: MonitorLink = {
    name: 'Chest strap',
    connect: async (onData, onLost) => {
      state.open++;
      send = onData;
      drop = onLost;
      return { battery: 55 };
    },
    close: () => void state.closed++,
  };
  const monitor = new HeartRateMonitorDriver(clock, async () => link);
  const readings: Reading<number>[] = [];
  monitor.heartRate.subscribe((reading) => readings.push(reading));
  return {
    clock,
    monitor,
    readings,
    state,
    send: (...bytes: number[]) => send(Uint8Array.from(bytes)),
    drop: () => drop(),
  };
}

describe('HeartRateMonitorDriver', () => {
  it('streams readings marked as measured', async () => {
    const { monitor, readings, send } = setup();
    expect(await monitor.connect()).toEqual({ kind: 'connected' });
    expect(monitor.battery()).toEqual({ kind: 'level', percent: 55 });
    send(0x00, 0x8e);
    expect(readings).toEqual([{ value: 142, at: 0, device: 'Chest strap', simulated: false }]);
  });

  it('says when skin contact is lost and shows no number', async () => {
    const { monitor, readings, send } = setup();
    await monitor.connect();
    send(0b100, 80);
    expect(monitor.skinContact()).toBe(false);
    expect(readings).toHaveLength(0);
    send(0b110, 80);
    expect(monitor.skinContact()).toBe(true);
    expect(readings).toHaveLength(1);
  });

  it('reconnects by itself and stops when disconnected', async () => {
    const { monitor, clock, state, drop } = setup();
    await monitor.connect();
    drop();
    expect(monitor.state()).toBe('reconnecting');
    clock.pass(1000);
    await flush();
    expect(monitor.state()).toBe('connected');
    expect(state.open).toBe(2);
    monitor.disconnect();
    expect(monitor.state()).toBe('notConnected');
    expect(clock.running).toBe(0);
  });
});
