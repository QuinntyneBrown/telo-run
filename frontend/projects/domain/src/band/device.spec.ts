// Acceptance Test
// Traces to: L2-005, L2-008, L2-023
// Description: retry waits, browser support, device names and the low battery notice
import { batteryNotice } from './battery-notice';
import { bluetoothSupport } from './bluetooth-support';
import { cleanDeviceName } from './device-name';
import { retryDelay } from './retry-delay';

const facts = {
  secureContext: true,
  webBluetooth: true,
  available: true,
  appleMobile: false,
  blocked: false,
};

describe('band rules', () => {
  it('waits 1, 2, 4, 8 and then 15 seconds', () => {
    expect([1, 2, 3, 4, 5, 6, 60].map(retryDelay)).toEqual([
      1000, 2000, 4000, 8000, 15000, 15000, 15000,
    ]);
  });

  it('names why a browser cannot connect', () => {
    expect(bluetoothSupport(facts)).toBe('ready');
    expect(bluetoothSupport({ ...facts, webBluetooth: false })).toBe('noWebBluetooth');
    expect(bluetoothSupport({ ...facts, webBluetooth: false, appleMobile: true })).toBe(
      'appleMobile',
    );
    expect(bluetoothSupport({ ...facts, secureContext: false, webBluetooth: false })).toBe(
      'notSecure',
    );
    expect(bluetoothSupport({ ...facts, blocked: true })).toBe('blocked');
    expect(bluetoothSupport({ ...facts, available: false })).toBe('off');
  });

  it('cleans an untrusted device name', () => {
    expect(cleanDeviceName('  Fit\u0000Pro\u0007\n Band ')).toBe('FitPro Band');
    expect(cleanDeviceName('x'.repeat(60))).toHaveLength(40);
    expect(cleanDeviceName(undefined)).toBe('Unnamed device');
    expect(cleanDeviceName('\u0000')).toBe('Unnamed device');
  });

  it('says once that the band is low', () => {
    const first = batteryNotice(15, false);
    expect(first.message).toBeDefined();
    expect(batteryNotice(12, first.shown).message).toBeUndefined();
    expect(batteryNotice(16, false).message).toBeUndefined();
    expect(batteryNotice(null, false).message).toBeUndefined();
  });
});
