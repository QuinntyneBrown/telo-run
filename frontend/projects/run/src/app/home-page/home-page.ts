import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, SpeedControl } from '@telo-run/components';
import { stepSpeed } from '@telo-run/domain';
import { RunStarter } from '../session/run-starter';

@Component({
  selector: 'tr-home-page',
  imports: [Button, RouterLink, SpeedControl],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly starter = inject(RunStarter);

  protected readonly starts = [
    { name: 'Walk', speedKmh: 5 },
    { name: 'Jog', speedKmh: 8 },
    { name: 'Run', speedKmh: 10 },
  ];
  protected readonly changing = signal(false);
  protected readonly speedKmh = signal(8);
  protected readonly failed = signal(false);

  protected step(kmh: number): void {
    this.speedKmh.update((speed) => stepSpeed(speed, kmh));
  }

  protected async start(speedKmh: number): Promise<void> {
    this.failed.set(false);
    this.failed.set(!(await this.starter.start(speedKmh)));
  }
}
