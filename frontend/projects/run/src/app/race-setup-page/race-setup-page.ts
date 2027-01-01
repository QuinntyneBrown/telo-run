import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { Button } from '@telo-run/components';
import {
  bestStretch,
  clockText,
  distanceText,
  myFiveKSeconds,
  paceInUnits,
  parseDecimal,
  type FieldSize,
  type Level,
  type StoredRun,
  type Units,
} from '@telo-run/domain';
import { RunRepositoryOnStore, SettingsRepository } from '@telo-run/infrastructure';
import { ghostChoice, runPoints } from '../session/ghosts';
import { RunStarter } from '../session/run-starter';

const distances = [
  // A free run has no goal. The distance only paces the simulated runners.
  { key: 'free', name: 'Free run', metres: 42_195 },
  { key: '1mile', name: '1 mile', metres: 1609.344 },
  { key: '5k', name: '5 km', metres: 5000 },
  { key: '10k', name: '10 km', metres: 10_000 },
  { key: 'half', name: 'Half marathon', metres: 21_097.5 },
  { key: 'own', name: 'My own', metres: 0 },
];
const levels: readonly { level: Level; name: string }[] = [
  { level: 'easy', name: 'Easy, 5 km in 45:00' },
  { level: 'steady', name: 'Steady, 5 km in 35:00' },
  { level: 'brisk', name: 'Brisk, 5 km in 28:00' },
  { level: 'fast', name: 'Fast, 5 km in 22:00' },
  { level: 'elite', name: 'Elite, 5 km in 16:00' },
];
const sizes: readonly FieldSize[] = [3, 5, 7, 11];

/** Distance, level and field, one press deeper than Home (L2-036). */
@Component({
  selector: 'tr-race-setup-page',
  imports: [Button, RouterLink],
  templateUrl: './race-setup-page.html',
  styleUrl: './race-setup-page.scss',
})
export class RaceSetupPage implements OnInit {
  private readonly store = inject(LOCAL_STORE);
  private readonly starter = inject(RunStarter);

  protected readonly distances = distances;
  protected readonly levels = levels;
  protected readonly sizes = sizes;
  protected readonly distance = signal('5k');
  protected readonly own = signal('');
  protected readonly level = signal<Level | 'mine'>('steady');
  protected readonly size = signal<FieldSize>(7);
  protected readonly speed = signal('8');
  protected readonly failed = signal(false);
  /** The choices show once the kept ones are in, so that loading never overwrites a press. */
  protected readonly ready = signal(false);
  protected readonly simulated = signal(true);
  protected readonly chosen = signal<string[]>([]);
  private readonly runs = new RunRepositoryOnStore(this.store);
  private readonly kept = signal<{ run: StoredRun; points: ReturnType<typeof runPoints> }[]>([]);
  private readonly units = signal<Units>('metric');

  /** Every kept run, with whether it covers this race and which is the best at it. */
  protected readonly ghosts = computed(() => {
    const metres = this.metres();
    const units = this.units();
    const rows = this.kept().map(({ run, points }) => {
      // Half a metre allows for the rounding of a stored distance.
      const free = this.distance() === 'free';
      const covers = free || (metres !== null && run.distanceM >= metres - 0.5);
      const best =
        covers && !free ? bestStretch(points, Math.min(metres ?? 0, run.distanceM))?.ms : undefined;
      const pace = run.distanceM > 0 ? run.runningMs / run.distanceM : null;
      const text = [
        new Date(run.startedAt).toLocaleDateString('en-GB', { dateStyle: 'long' }),
        distanceText(run.distanceM, units),
        clockText(run.runningMs),
        paceInUnits(pace, units),
      ].join(', ');
      return { id: run.id, text, covers, best: best ?? null };
    });
    const fastest = Math.min(...rows.map(({ best }) => best ?? Number.POSITIVE_INFINITY));
    // Only one run is marked, the newest of any that tie.
    const marked = rows.find((row) => row.best === fastest);
    return rows.map((row) => ({ ...row, isBest: row === marked }));
  });
  /** The runner's own 5 km time, or null before a run of 1 km. */
  protected readonly myPace = computed(() =>
    myFiveKSeconds(
      this.kept().map(({ run }) => run),
      new Date(),
    ),
  );
  protected readonly myPaceText = computed(() => clockText((this.myPace() ?? 0) * 1000));
  protected readonly anyGhost = computed(() => this.ghosts().some(({ covers }) => covers));

  private readonly metres = computed(() => {
    if (this.distance() !== 'own')
      return distances.find((item) => item.key === this.distance())?.metres ?? 5000;
    const km = parseDecimal(this.own());
    return km !== undefined && km >= 0.5 && km <= 42.2 ? km * 1000 : null;
  });
  private readonly speedKmh = computed(() => {
    const kmh = parseDecimal(this.speed());
    return kmh !== undefined && kmh > 0 && kmh <= 30 ? kmh : null;
  });
  protected readonly problem = computed(() => {
    if (this.failed()) return 'The run did not open. Press start again.';
    if (this.metres() === null) return 'Enter a distance from 0.5 to 42.2 km.';
    return this.speedKmh() === null ? 'Enter a speed above 0, up to 30 km/h.' : '';
  });

  async ngOnInit(): Promise<void> {
    await this.restore().catch(() => undefined);
    this.ready.set(true);
  }

  private async restore(): Promise<void> {
    this.units.set((await new SettingsRepository(this.store).read()).units);
    const runs = await this.runs.summaries();
    this.kept.set(
      await Promise.all(
        runs.map(async (run) => ({ run, points: runPoints(await this.runs.points(run.id)) })),
      ),
    );
    const kept = await this.store.read<Record<string, unknown>>('settings', 'race');
    // The runner's own pace is the first offer, once there is one.
    if (this.myPace() !== null && (!kept || kept['level'] === 'mine')) this.level.set('mine');
    if (!kept) return;
    if (distances.some((item) => item.key === kept['distance']))
      this.distance.set(kept['distance'] as string);
    if (typeof kept['own'] === 'string') this.own.set(kept['own'].slice(0, 8));
    if (levels.some((item) => item.level === kept['level'])) this.level.set(kept['level'] as Level);
    if (sizes.includes(kept['size'] as FieldSize)) this.size.set(kept['size'] as FieldSize);
    if (typeof kept['speed'] === 'string') this.speed.set(kept['speed'].slice(0, 8));
  }

  protected choose(id: string, chosen: boolean): void {
    this.chosen.update((ids) => (chosen ? [...ids, id] : ids.filter((other) => other !== id)));
  }

  protected async start(): Promise<void> {
    const distanceM = this.metres();
    const speedKmh = this.speedKmh();
    if (distanceM === null || speedKmh === null) return;
    const choices = {
      distance: this.distance(),
      own: this.own(),
      level: this.level(),
      size: this.size(),
      speed: this.speed(),
    };
    await this.store.transact(['settings'], (writer) => writer.put('settings', 'race', choices));
    this.failed.set(false);
    const covering = new Set(this.ghosts().flatMap(({ id, covers }) => (covers ? [id] : [])));
    const ghosts = this.kept()
      .filter(({ run }) => covering.has(run.id) && this.chosen().includes(run.id))
      .map(({ run, points }) => ghostChoice(run, points));
    const level = this.level();
    const own = level === 'mine' ? this.myPace() : null;
    const race = {
      distanceM,
      free: this.distance() === 'free',
      level: level === 'mine' ? ('steady' as const) : level,
      ...(own !== null && { own5kSeconds: own }),
      size: this.size(),
      ghosts,
      alone: !this.simulated(),
    };
    this.failed.set(!(await this.starter.start(speedKmh, race)));
  }
}
