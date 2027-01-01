export interface BluetoothFacts {
  secureContext: boolean;
  webBluetooth: boolean;
  /** What `getAvailability()` answers. */
  available: boolean;
  appleMobile: boolean;
  blocked: boolean;
}

export type BluetoothSupport =
  'ready' | 'noWebBluetooth' | 'appleMobile' | 'notSecure' | 'blocked' | 'off';

/** Why this browser cannot connect, if it cannot (L2-005). */
export function bluetoothSupport(facts: BluetoothFacts): BluetoothSupport {
  if (!facts.secureContext) return 'notSecure';
  if (!facts.webBluetooth) return facts.appleMobile ? 'appleMobile' : 'noWebBluetooth';
  if (facts.blocked) return 'blocked';
  return facts.available ? 'ready' : 'off';
}
