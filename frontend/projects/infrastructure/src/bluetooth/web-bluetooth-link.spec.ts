// Acceptance Test
// Traces to: L2-020, L2-017, L2-006
// Description: the Web Bluetooth adapter asks for the FitPro service only and subscribes once
import { FITPRO_FACTS } from '@telo-run/domain';
import { chooseFitPro, type WebBluetooth } from './web-bluetooth-link';

function fakeDevice() {
  const log: string[] = [];
  const listeners = new Map<string, (event: unknown) => void>();
  const notify = {
    value: new DataView(Uint8Array.from([0xcd, 1]).buffer),
    startNotifications: async () => void log.push('subscribe'),
    addEventListener: (name: string, listener: (event: unknown) => void) =>
      listeners.set(name, listener),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  const write = {
    writeValueWithResponse: async (data: Uint8Array) => void log.push(`write ${data.length}`),
  };
  const services: string[] = [];
  const gatt = {
    connect: async () => ({
      getPrimaryService: async (id: string) => {
        services.push(id);
        if (id === 'battery_service') throw new Error('no battery');
        return {
          getCharacteristic: async (name: string) =>
            name === FITPRO_FACTS.notifyCharacteristic ? notify : write,
        };
      },
    }),
    disconnect: () => void log.push('disconnect'),
  };
  const device = {
    id: 'a',
    name: 'Band',
    gatt,
    addEventListener: (name: string, listener: (event: unknown) => void) =>
      listeners.set(name, listener),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  return { device, log, listeners, services, notify };
}

describe('chooseFitPro', () => {
  it('asks for the FitPro service, subscribes and writes to the write characteristic', async () => {
    const { device, log, services, listeners } = fakeDevice();
    let asked: unknown;
    const bluetooth = { requestDevice: async (options: unknown) => ((asked = options), device) };
    const link = await chooseFitPro(bluetooth as unknown as WebBluetooth, 'supported');
    expect(asked).toEqual({
      filters: [
        { services: [FITPRO_FACTS.service] },
        { name: 'BROOKSTONE' },
        { manufacturerData: [{ companyIdentifier: 0xaa01 }] },
      ],
      optionalServices: [FITPRO_FACTS.service, 'battery_service'],
    });
    let heard: number[] = [];
    let lost = 0;
    const opened = await link!.connect(
      (data) => (heard = [...data]),
      () => lost++,
    );
    expect(opened).toEqual({ battery: undefined });
    expect(services).toEqual([FITPRO_FACTS.service, 'battery_service']);
    listeners.get('characteristicvaluechanged')!({
      target: { value: new DataView(Uint8Array.from([7, 8]).buffer) },
    });
    expect(heard).toEqual([7, 8]);
    await link!.write(Uint8Array.from([1, 2, 3]));
    listeners.get('gattserverdisconnected')!({});
    expect(lost).toBe(1);
    link!.close();
    expect(log).toEqual(['subscribe', 'write 3', 'disconnect']);
    expect(listeners.size).toBe(0);
  });

  it('can offer every nearby device, and gives nothing when the chooser is closed', async () => {
    const asked: unknown[] = [];
    const bluetooth = {
      requestDevice: async (options: unknown) => {
        asked.push(options);
        throw new Error('cancelled');
      },
    };
    expect(await chooseFitPro(bluetooth as unknown as WebBluetooth, 'all')).toBeNull();
    expect(asked).toEqual([
      { acceptAllDevices: true, optionalServices: [FITPRO_FACTS.service, 'battery_service'] },
    ]);
  });

  it('writes without a reply where the characteristic takes only that', async () => {
    const { device, log } = fakeDevice();
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(FITPRO_FACTS.service);
    Object.assign(await service.getCharacteristic(FITPRO_FACTS.writeCharacteristic), {
      properties: { write: false },
      writeValueWithoutResponse: async () => void log.push('write without reply'),
    });
    const bluetooth = { requestDevice: async () => device };
    const link = await chooseFitPro(bluetooth as unknown as WebBluetooth, 'supported');
    await link!.connect(
      () => undefined,
      () => undefined,
    );
    await link!.write(Uint8Array.of(1));
    expect(log).toContain('write without reply');
  });
});
