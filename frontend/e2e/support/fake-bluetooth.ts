import type { Page } from '@playwright/test';

/**
 * Stands in for the browser's Web Bluetooth, so that no test uses real hardware. `choose` is what the runner does in
 * the chooser. The fake band answers the heart rate request with a published sample frame of 71 bpm.
 */
export async function fakeBluetooth(page: Page, choose: 'band' | 'nothing'): Promise<void> {
  await page.addInitScript((choice) => {
    const frame = [
      0xcd, 0x00, 0x11, 0x15, 0x01, 0x0e, 0x00, 0x0c, 0x2a, 0xf8, 0x00, 0x01, 0x00, 0x00, 0x31,
      0x2c, 0x62, 0x75, 0x54, 0x47,
    ];
    let listener: (event: unknown) => void = () => undefined;
    const characteristic = {
      addEventListener: (_: string, added: typeof listener) => void (listener = added),
      removeEventListener: () => void (listener = () => undefined),
      startNotifications: async () => undefined,
      readValue: async () => new DataView(new Uint8Array([87]).buffer),
      writeValueWithResponse: async (data: Uint8Array) => {
        // The request for live heart rate ends in 1.
        if (data[5] === 0x18 && data.at(-1) === 1)
          setTimeout(() =>
            listener({ target: { value: new DataView(new Uint8Array(frame).buffer) } }),
          );
      },
    };
    const server = {
      getPrimaryService: async () => ({ getCharacteristic: async () => characteristic }),
    };
    const device = {
      id: 'band-5-id',
      name: 'Band 5',
      gatt: { connect: async () => server, disconnect: () => undefined },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    Object.defineProperty(navigator, 'bluetooth', {
      value: {
        getAvailability: async () => true,
        getDevices: async () => (choice === 'band' ? [device] : []),
        requestDevice: async () => {
          if (choice === 'nothing') throw new DOMException('cancelled', 'NotFoundError');
          return device;
        },
      },
    });
  }, choose);
}
