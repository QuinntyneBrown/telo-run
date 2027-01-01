import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MONOTONIC_CLOCK } from '@telo-run/api';
import { Button } from '@telo-run/components';
import type { BluetoothSupport } from '@telo-run/domain';
import { browserBluetooth } from '@telo-run/infrastructure';
import { BandMonitor, type SourceKind } from '../session/band-monitor';
import { BandSearch } from '../session/band-search';
import { Diagnostics } from '../session/diagnostics';

const cannot: Record<Exclude<BluetoothSupport, 'ready'>, string> = {
  noWebBluetooth:
    'This browser cannot connect to Bluetooth devices. Use Chrome or Edge on a computer or an Android device. Running without a band works fully.',
  appleMobile:
    'Safari, Chrome and Edge on an iPhone or iPad cannot connect to Bluetooth devices. Use an Android tablet or a computer. Running without a band works fully.',
  notSecure: 'Connecting needs a secure page: HTTPS or localhost.',
  blocked: 'Bluetooth is blocked on this device. Allow it in the browser or system settings.',
  off: 'Bluetooth is off. Turn it on, then check again.',
};

@Component({
  selector: 'tr-band-page',
  imports: [Button, RouterLink],
  templateUrl: './band-page.html',
  styleUrl: './band-page.scss',
})
export class BandPage implements OnInit {
  protected readonly monitor = inject(BandMonitor);
  private readonly search = inject(BandSearch);
  private readonly diagnostics = inject(Diagnostics);
  private readonly clock = inject(MONOTONIC_CLOCK);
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

  protected async check(): Promise<void> {
    this.support.set(await browserBluetooth());
  }

  protected async connect(
    kind: SourceKind,
    mode: 'supported' | 'all' = 'supported',
  ): Promise<void> {
    this.message.set('');
    this.search.mode = mode;
    const result = await this.monitor.connect(kind);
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
