import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, MONOTONIC_CLOCK } from '@telo-run/api';
import { Button } from '@telo-run/components';
import type { BluetoothSupport } from '@telo-run/domain';
import {
  browserBluetooth,
  DeviceRepository,
  permittedIds,
  webBluetooth,
} from '@telo-run/infrastructure';
import { BandMonitor, type SourceKind } from '../session/band-monitor';
import { Motion } from '../session/motion';
import { OFFERS_SIMULATOR } from '../session/simulator';
import { UnitsChoice } from '../session/units-choice';
import { BandSearch } from '../session/band-search';
import { Diagnostics } from '../session/diagnostics';

const cannot: Record<Exclude<BluetoothSupport, 'ready'>, string> = {
  noWebBluetooth:
    'This browser cannot connect to Bluetooth devices. Use Chrome or Edge on a computer or an Android device.',
  appleMobile:
    'Safari, Chrome and Edge on an iPhone or iPad cannot connect to Bluetooth devices. Use an Android tablet or a computer.',
  notSecure: 'Connecting needs a secure page: HTTPS or localhost.',
  blocked: 'Bluetooth is blocked on this device. Allow it in the browser or system settings.',
  off: 'Bluetooth is off. Turn it on, then check again.',
};

@Component({
  selector: 'tr-band-page',
  imports: [Button, RouterLink],
  templateUrl: './band-page.html',
  styleUrl: './band-page.scss',
  providers: [UnitsChoice],
})
export class BandPage implements OnInit {
  protected readonly monitor = inject(BandMonitor);
  protected readonly offersSimulator = inject(OFFERS_SIMULATOR);
  private readonly motion = inject(Motion);
  private readonly units = inject(UnitsChoice).units;
  /** How fast the runner's steps move them now. */
  protected readonly speed = computed(() => {
    this.monitor.tick();
    const kmh = this.motion.speedKmh();
    return this.units() === 'metric'
      ? `${kmh.toFixed(1)} km/h`
      : `${(kmh / 1.609344).toFixed(1)} mph`;
  });
  private readonly search = inject(BandSearch);
  private readonly diagnostics = inject(Diagnostics);
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly devices = new DeviceRepository(inject(LOCAL_STORE));
  /** Bands connected before that this browser still lets the app reach. */
  protected readonly remembered = signal<readonly { id: string; name: string }[]>([]);
  protected readonly recording = signal(this.diagnostics.on);

  protected readonly support = signal<BluetoothSupport | null>(null);
  protected readonly message = signal('');
  protected readonly searchedAll = signal(false);
  protected readonly cannot = computed(() => {
    const support = this.support();
    return support && support !== 'ready' ? cannot[support] : '';
  });
  protected readonly state = computed(() => {
    const device =
      this.monitor.kind() === 'simulated' ? 'Simulated band' : this.monitor.deviceName();
    return {
      notConnected: 'Band not connected',
      connecting: 'Connecting',
      connected: `${device} connected`,
      reconnecting: 'Signal lost. Trying again.',
      failed: 'The band did not connect. Try again.',
    }[this.monitor.state()];
  });
  protected readonly off = computed(() =>
    ['notConnected', 'failed'].includes(this.monitor.state()),
  );
  protected readonly heartRate = computed(() => {
    const heartRate = this.monitor.heartRate();
    if (heartRate.kind !== 'live') return null;
    const source = heartRate.source === 'simulated' ? 'Simulated' : heartRate.device;
    return { bpm: heartRate.bpm, source };
  });

  protected tryAgain(): Promise<void> {
    const kind = this.monitor.kind();
    this.monitor.disconnect();
    return this.connect(kind);
  }

  protected record(on: boolean): void {
    if (on) this.diagnostics.start();
    else this.diagnostics.stop();
    this.recording.set(on);
  }

  protected note(input: HTMLInputElement): void {
    if (!input.value.trim()) return;
    this.diagnostics.note(Math.round(this.clock.now()), input.value.trim());
    input.value = '';
  }

  protected save(): void {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([this.diagnostics.text()], { type: 'text/plain' }));
    link.download = 'telo-run-band-recording.txt';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  ngOnInit(): Promise<void> {
    return this.check();
  }

  protected async forget(id: string): Promise<void> {
    await this.devices.forget(id);
    await this.recall();
  }

  private async recall(): Promise<void> {
    const known = await this.devices.all().catch(() => []);
    const permitted = await permittedIds(known.length ? webBluetooth() : undefined);
    this.remembered.set(known.filter(({ id }) => permitted.includes(id)));
  }

  protected async check(): Promise<void> {
    this.support.set(await browserBluetooth());
    await this.recall();
  }

  protected async connect(
    kind: SourceKind,
    mode: 'supported' | 'all' = 'supported',
    remembered = '',
  ): Promise<void> {
    this.message.set('');
    this.search.mode = mode;
    this.search.remembered = remembered;
    this.search.chosen = null;
    const result = await this.monitor.connect(kind);
    const chosen = this.search.chosen as { id: string; name: string } | null;
    if (result.kind === 'connected' && kind === 'band' && chosen) {
      await this.devices.remember({ ...chosen, kind: 'band' });
      await this.recall();
    }
    if (result.kind === 'cancelled') {
      this.message.set(
        'No device was chosen. It may be asleep, out of range or connected elsewhere.',
      );
      if (kind === 'band') this.searchedAll.set(true);
    } else if (result.kind === 'noAnswer')
      this.message.set(
        'The device was out of reach or did not answer. Disconnect it from the FitPro2 phone app first.',
      );
  }
}
