/// <reference types="web-bluetooth" />
import { FITPRO_FACTS } from '@telo-run/domain';
import type { FitProLink } from './fitpro-band';

export type WebBluetooth = Pick<Bluetooth, 'requestDevice'>;

const BATTERY = 'battery_service';

/** The chooser, from the runner's own press. Only these services are ever asked for (L2-017). */
export async function chooseFitPro(
  bluetooth: WebBluetooth,
  search: 'supported' | 'all',
): Promise<FitProLink | null> {
  const options: RequestDeviceOptions =
    search === 'supported'
      ? { filters: [{ services: [FITPRO_FACTS.service] }], optionalServices: [BATTERY] }
      : { acceptAllDevices: true, optionalServices: [FITPRO_FACTS.service, BATTERY] };
  const device = await bluetooth.requestDevice(options).catch(() => null);
  return device ? new WebBluetoothLink(device) : null;
}

class WebBluetoothLink implements FitProLink {
  private writing: BluetoothRemoteGATTCharacteristic | null = null;
  private release: () => void = () => undefined;

  constructor(private readonly device: BluetoothDevice) {}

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
    return { battery: await this.battery(server) };
  }

  async write(data: Uint8Array): Promise<void> {
    await this.writing?.writeValueWithResponse(data as BufferSource);
  }

  close(): void {
    this.release();
    this.device.gatt?.disconnect();
  }

  private async battery(server: BluetoothRemoteGATTServer): Promise<number | undefined> {
    try {
      const service = await server.getPrimaryService(BATTERY);
      const level = await service.getCharacteristic('battery_level');
      return (await level.readValue()).getUint8(0);
    } catch {
      return undefined;
    }
  }
}
