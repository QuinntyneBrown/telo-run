// Acceptance Test
// Traces to: L2-022
// Description: a stale or doubtful heart rate is never live
import { HeartRateGate } from './heart-rate-gate';

const band = { source: 'band' as const, device: 'FitPro', simulated: false };
const monitor = { source: 'monitor' as const, device: 'Chest strap', simulated: false };

describe('heart rate gate', () => {
  it('ignores values outside 30 to 240 bpm', () => {
    const gate = new HeartRateGate();
    gate.connected(band, 0);
    gate.reading(band, 29, 1000);
    gate.reading(band, 241, 1000);
    expect(gate.view(1000)).toEqual({ kind: 'none', reason: 'waiting' });
    gate.reading(band, 30, 2000);
    expect(gate.view(2000)).toMatchObject({ kind: 'live', bpm: 30 });
  });

  it('goes stale after 30 seconds for the band and 10 for a monitor', () => {
    const gate = new HeartRateGate();
    gate.reading(band, 120, 0);
    expect(gate.view(30_000)).toMatchObject({ kind: 'live', bpm: 120 });
    expect(gate.view(30_001)).toEqual({ kind: 'none', reason: 'signalLost' });
    gate.reading(monitor, 130, 40_000);
    expect(gate.view(50_000)).toMatchObject({ kind: 'live', device: 'Chest strap' });
    expect(gate.view(50_001)).toEqual({ kind: 'none', reason: 'signalLost' });
  });

  it('prefers a live monitor, and falls back to the band', () => {
    const gate = new HeartRateGate();
    gate.reading(band, 100, 0);
    gate.reading(monitor, 140, 0);
    expect(gate.view(5000)).toMatchObject({ bpm: 140, device: 'Chest strap', source: 'measured' });
    gate.reading(band, 101, 20_000);
    expect(gate.view(20_000)).toMatchObject({ bpm: 101, device: 'FitPro' });
  });

  it('says when there is no skin contact or no device', () => {
    const gate = new HeartRateGate();
    expect(gate.view(0)).toEqual({ kind: 'none', reason: 'notConnected' });
    gate.connected(monitor, 0);
    gate.noSkinContact(monitor);
    expect(gate.view(1)).toEqual({ kind: 'none', reason: 'noSkinContact' });
    gate.reading(monitor, 90, 2);
    expect(gate.view(2)).toMatchObject({ kind: 'live' });
    gate.disconnected(monitor);
    expect(gate.view(3)).toEqual({ kind: 'none', reason: 'notConnected' });
  });

  it('marks a simulated source', () => {
    const gate = new HeartRateGate();
    gate.reading({ ...band, simulated: true }, 120, 0);
    expect(gate.view(0)).toMatchObject({ source: 'simulated' });
  });

  it('stops counting readings as live when a device drops', () => {
    const gate = new HeartRateGate();
    gate.reading(band, 120, 0);
    gate.dropped(band);
    expect(gate.view(1)).toEqual({ kind: 'none', reason: 'signalLost' });
    gate.reading(band, 121, 2000);
    expect(gate.view(2000)).toMatchObject({ bpm: 121 });
  });
});
