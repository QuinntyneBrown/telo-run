import { bluetoothSupport, type BluetoothSupport } from '@telo-run/domain';
import type { WebBluetooth } from './web-bluetooth-link';

/** The browser's own chooser. Ask for it only from the runner's press. */
export const webBluetooth = (): WebBluetooth => navigator.bluetooth;

/** What this browser can do with Bluetooth (L2-005). */
export async function browserBluetooth(): Promise<BluetoothSupport> {
  const bluetooth = navigator.bluetooth as { getAvailability?(): Promise<boolean> } | undefined;
  return bluetoothSupport({
    secureContext: window.isSecureContext,
    webBluetooth: bluetooth !== undefined,
    available: (await bluetooth?.getAvailability?.().catch(() => false)) ?? true,
    appleMobile: /iPhone|iPad|iPod/.test(navigator.userAgent),
    blocked: false,
  });
}
