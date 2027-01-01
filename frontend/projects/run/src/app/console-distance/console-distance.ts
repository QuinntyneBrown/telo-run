import { Component, inject, input, signal } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import { Button } from '@telo-run/components';
import {
  correctionNeedsConfirming,
  correctRun,
  distanceText,
  parseDecimal,
  type Units,
} from '@telo-run/domain';
import { RunRepositoryOnStore, SettingsRepository } from '@telo-run/infrastructure';

const MILE_M = 1609.344;

/** Offered on results: the distance the treadmill's console shows, which the run then takes (L2-012). */
@Component({
  selector: 'tr-console-distance',
  imports: [Button],
  templateUrl: './console-distance.html',
  styleUrl: './console-distance.scss',
})
export class ConsoleDistance {
  readonly runId = input.required<string>();

  private readonly store = inject(LOCAL_STORE);
  private readonly repository = new RunRepositoryOnStore(this.store);
  protected readonly unitName = signal('km');
  protected readonly doubt = signal<{ metres: number; from: string } | null>(null);
  protected readonly used = signal('');
  private units: Units = 'metric';

  constructor() {
    void new SettingsRepository(this.store)
      .read()
      .then(({ units }) => {
        this.units = units;
        this.unitName.set(units === 'metric' ? 'km' : 'miles');
      })
      .catch(() => undefined);
  }

  private async find() {
    return (await this.repository.summaries()).find(({ id }) => id === this.runId());
  }

  protected async correct(typed: string): Promise<void> {
    const value = parseDecimal(typed);
    const run = await this.find();
    if (!run || value === undefined || value <= 0) return;
    const metres = value * (this.units === 'metric' ? 1000 : MILE_M);
    const recorded = run.recordedM ?? run.distanceM;
    if (correctionNeedsConfirming(recorded, metres))
      this.doubt.set({ metres, from: distanceText(recorded, this.units) });
    else await this.use(metres);
  }

  protected async use(metres: number): Promise<void> {
    const run = await this.find();
    if (!run) return;
    await this.repository.update(correctRun(run, metres));
    this.doubt.set(null);
    this.used.set(distanceText(metres, this.units));
  }
}
