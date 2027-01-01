import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@telo-run/components';
import type { ConnectionState } from '@telo-run/domain';
import { BandMonitor } from '../session/band-monitor';

const words: Record<ConnectionState, string> = {
  notConnected: 'Band not connected',
  connecting: 'Connecting',
  connected: 'Simulated band connected',
  reconnecting: 'Signal lost. Trying again.',
  failed: 'The band did not connect. Try again.',
};

@Component({
  selector: 'tr-band-page',
  imports: [Button, RouterLink],
  templateUrl: './band-page.html',
  styleUrl: './band-page.scss',
})
export class BandPage {
  protected readonly monitor = inject(BandMonitor);
  protected readonly state = computed(() => words[this.monitor.state()]);
  protected readonly off = computed(() =>
    ['notConnected', 'failed'].includes(this.monitor.state()),
  );
  protected readonly bpm = computed(() => {
    const heartRate = this.monitor.heartRate();
    return heartRate.kind === 'live' ? heartRate.bpm : null;
  });
}
