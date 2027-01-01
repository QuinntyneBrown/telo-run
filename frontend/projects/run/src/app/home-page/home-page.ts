import { LOCAL_STORE } from '@telo-run/api';
import type { OnInit } from '@angular/core';
import { Component, inject, Injector, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, SpeedControl } from '@telo-run/components';
import { stepSpeed } from '@telo-run/domain';
import { RunStarter } from '../session/run-starter';
import { LastRace, type RaceChoice } from '../session/last-race';
import { Recovery } from '../session/recovery';
import { RunLock } from '../session/run-lock';
import { UnfinishedRun, type SavedRun } from '../session/unfinished-run';

@Component({
  selector: 'tr-home-page',
  imports: [Button, RouterLink, SpeedControl],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage implements OnInit {
  private readonly starter = inject(RunStarter);
  private readonly unfinished = inject(UnfinishedRun);
  private readonly injector = inject(Injector);
  protected readonly saved = signal<SavedRun | null>(null);
  private readonly lock = inject(RunLock);
  protected readonly elsewhere = signal(false);
  protected readonly last = signal<(RaceChoice & { km: number }) | null>(null);

  protected readonly starts = [
    { name: 'Walk', speedKmh: 5 },
    { name: 'Jog', speedKmh: 8 },
    { name: 'Run', speedKmh: 10 },
  ];
  protected readonly changing = signal(false);
  protected readonly speedKmh = signal(8);
  protected readonly failed = signal(false);

  async ngOnInit(): Promise<void> {
    this.elsewhere.set(await this.lock.elsewhere());
    if (this.elsewhere()) return;
    // Asked for only with a store: repeating and racing need it.
    if (this.injector.get(LOCAL_STORE, null)) {
      const last = await this.injector.get(LastRace).read();
      if (last) this.last.set({ ...last, km: Number((last.distanceM / 1000).toFixed(2)) });
    }
    this.saved.set(await this.unfinished.read().catch(() => null));
  }

  protected async carryOn(saved: SavedRun): Promise<void> {
    this.failed.set(false);
    this.failed.set(!(await this.starter.recover(saved)));
  }

  protected async keep(saved: SavedRun): Promise<void> {
    // Asked for only now: keeping a run needs the store, which Home otherwise does without.
    await this.injector.get(Recovery).keep(saved);
    this.saved.set(null);
  }

  protected async discard(): Promise<void> {
    await this.unfinished.clear();
    this.saved.set(null);
  }

  protected async repeat(last: RaceChoice): Promise<void> {
    this.failed.set(false);
    this.failed.set(!(await this.injector.get(LastRace).repeat(last)));
  }

  protected async raceGhost(): Promise<void> {
    this.failed.set(false);
    this.failed.set(!(await this.injector.get(LastRace).ghost()));
  }

  protected step(kmh: number): void {
    this.speedKmh.update((speed) => stepSpeed(speed, kmh));
  }

  protected async start(speedKmh: number): Promise<void> {
    this.failed.set(false);
    this.failed.set(!(await this.starter.start(speedKmh)));
  }
}
