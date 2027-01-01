/// <reference types="web-bluetooth" />
import { FITPRO_FACTS } from '@telo-run/domain';
import type { FitProLink } from './fitpro-band';
import type { MonitorLink } from './heart-rate-monitor-driver';

export type WebBluetooth = Pick<Bluetooth, 'requestDevice'>;

const BATTERY = 'battery_service';
const HEART_RATE = 'heart_rate';

async function readBattery(server: BluetoothRemoteGATTServer): Promise<number | undefined> {
  try {
    const service = await server.getPrimaryService(BATTERY);
    const level = await service.getCharacteristic('battery_level');
    return (await level.readValue()).getUint8(0);
  } catch {
    return undefined;
  }
}

/** The chooser, from the runner's own press. Only these services are ever asked for (L2-017). */
export async function chooseFitPro(
  bluetooth: WebBluetooth,
  search: 'supported' | 'all',
): Promise<FitProLink | null> {
  const options: RequestDeviceOptions =
    search === 'supported'
      ? {
          filters: [
            { services: [FITPRO_FACTS.service] },
            { name: FITPRO_FACTS.advertisedName },
            { manufacturerData: [{ companyIdentifier: FITPRO_FACTS.makerId }] },
          ],
          optionalServices: [FITPRO_FACTS.service, BATTERY],
        }
      : { acceptAllDevices: true, optionalServices: [FITPRO_FACTS.service, BATTERY] };
  const device = await bluetooth.requestDevice(options).catch(() => null);
  return device ? new WebBluetoothLink(device) : null;
}

class WebBluetoothLink implements FitProLink {
  private writing: BluetoothRemoteGATTCharacteristic | null = null;
  private release: () => void = () => undefined;

  constructor(private readonly device: BluetoothDevice) {}

  get id(): string {
    return this.device.id;
  }

  get name(): string | undefined {
    return this.device.name;
  }

  async connect(onData: (data: Uint8Array) => void, onLost: () => void) {
    const gatt = this.device.gatt;
    if (!gatt) throw new Error('The device has no GATT server.');
    this.release();
    const server = await gatt.connect();
    const service = await server.getPrimaryService(FITPRO_FACTS.service);
    this.writing = await service.getCharacteristic(FITPRO_FACTS.writeCharacteristic);
    const notify = await service.getCharacteristic(FITPRO_FACTS.notifyCharacteristic);
    const value = (event: Event) => {
      const data = (event.target as BluetoothRemoteGATTCharacteristic).value;
      if (data) onData(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
    };
    // The same listeners are removed and added on every connection, so a reading never doubles.
    notify.addEventListener('characteristicvaluechanged', value);
    this.device.addEventListener('gattserverdisconnected', onLost);
    this.release = () => {
      notify.removeEventListener('characteristicvaluechanged', value);
      this.device.removeEventListener('gattserverdisconnected', onLost);
    };
    await notify.startNotifications();
    return { battery: await readBattery(server) };
  }

  async write(data: Uint8Array): Promise<void> {
    const to = this.writing;
    // Some bands take writes only without a reply, and refuse the other kind.
    if (to?.properties?.write === false) await to.writeValueWithoutResponse(data as BufferSource);
    else await to?.writeValueWithResponse(data as BufferSource);
  }

  close(): void {
    this.release();
    this.device.gatt?.disconnect();
  }
}

/** The ids of devices this browser still permits, or none where it cannot say (L2-007). */
export async function permittedIds(bluetooth: WebBluetooth | undefined): Promise<string[]> {
  const list = (bluetooth as Partial<Bluetooth> | undefined)?.getDevices;
  if (!list) return [];
  const devices = await list.call(bluetooth).catch(() => []);
  return devices.map((device) => device.id);
}

/** A band connected before, without the chooser. */
export async function rememberedFitPro(
  bluetooth: WebBluetooth,
  id: string,
): Promise<WebBluetoothLink | null> {
  const devices = await (bluetooth as Bluetooth).getDevices().catch(() => []);
  const device = devices.find((item) => item.id === id);
  return device ? new WebBluetoothLink(device) : null;
}

/** The chooser for a standard monitor. It is only read from (L2-017). */
export async function chooseHeartRateMonitor(bluetooth: WebBluetooth): Promise<MonitorLink | null> {
  const device = await bluetooth
    .requestDevice({ filters: [{ services: [HEART_RATE] }], optionalServices: [BATTERY] })
    .catch(() => null);
  if (!device) return null;
  let release: () => void = () => undefined;
  return {
    get name() {
      return device.name;
    },
    async connect(onData, onLost) {
      const gatt = device.gatt;
      if (!gatt) throw new Error('The device has no GATT server.');
      release();
      const server = await gatt.connect();
      const service = await server.getPrimaryService(HEART_RATE);
      const measurement = await service.getCharacteristic('heart_rate_measurement');
      const value = (event: Event) => {
        const data = (event.target as BluetoothRemoteGATTCharacteristic).value;
        if (data) onData(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
      };
      measurement.addEventListener('characteristicvaluechanged', value);
      device.addEventListener('gattserverdisconnected', onLost);
      release = () => {
        measurement.removeEventListener('characteristicvaluechanged', value);
        device.removeEventListener('gattserverdisconnected', onLost);
      };
      await measurement.startNotifications();
      return { battery: await readBattery(server) };
    },
    close() {
      release();
      device.gatt?.disconnect();
    },
  };
}
