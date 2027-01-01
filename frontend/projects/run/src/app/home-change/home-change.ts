import type { OnInit } from '@angular/core';
import { Component, computed, inject, Injector, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { Button } from '@telo-run/components';
import type { Level, StoredRun } from '@telo-run/domain';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';
import { ghostChoice, runPoints, type GhostChoice } from '../session/ghosts';
import { RunStarter } from '../session/run-starter';

const listed = [
  { key: '5k', name: '5 km', metres: 5000 },
  { key: '10k', name: '10 km', metres: 10_000 },
  { key: 'half', name: 'Half', metres: 21_097.5 },
  // A free run has no goal. The distance only paces the simulated runners.
  { key: 'free', name: 'Free run', metres: 42_195 },
];
const opponents = [
  { key: 'field', name: 'Seven runners' },
  { key: 'ghost', name: 'My last run' },
  { key: 'both', name: 'Both' },
  { key: 'none', name: 'Nobody' },
] as const;
type Against = (typeof opponents)[number]['key'];

/** What Change opens below the line: distance, who to race and how fast they go. Home's Start uses it. */
@Component({
  selector: 'tr-home-change',
  imports: [Button, RouterLink],
  templateUrl: './home-change.html',
  styleUrl: './home-change.scss',
})
export class HomeChange implements OnInit {
  /** How fast the others went in the last race, which is offered first. */
  readonly firstLevel = input<Level>('steady');
  /** The last race's distance, which is chosen first and offered even when it is not in the list. */
  readonly firstDistanceM = input(5000);

  private readonly injector = inject(Injector);
  private readonly starter = inject(RunStarter);

  protected readonly distances = computed(() => {
    const metres = this.firstDistanceM();
    if (listed.some((item) => Math.abs(item.metres - metres) < 1)) return listed;
    const name = `${Number((metres / 1000).toFixed(2))} km`;
    return [{ key: 'last', name, metres }, ...listed];
  });
  protected readonly distance = linkedSignal(
    () =>
      this.distances().find((item) => Math.abs(item.metres - this.firstDistanceM()) < 1)?.key ??
      '5k',
  );
  protected readonly against = signal<Against>('field');
  protected readonly paces = [
    { level: 'walk', name: 'Walk' },
    { level: 'steady', name: 'Jog' },
    { level: 'brisk', name: 'Run' },
  ] as const;
  protected readonly level = linkedSignal(() => this.firstLevel());
  private readonly last = signal<{ run: StoredRun; ghost: GhostChoice } | null>(null);

  private readonly chosen = computed(
    () =>
      this.distances().find(({ key }) => key === this.distance()) ?? { key: '5k', metres: 5000 },
  );
  /** Racing the last run is offered only when it covers the distance. */
  private readonly covered = computed(() => {
    const last = this.last();
    const { key, metres } = this.chosen();
    // Half a metre allows for the rounding of a stored distance.
    return last !== null && (key === 'free' || last.run.distanceM >= metres - 0.5);
  });
  protected readonly opponents = computed(() =>
    opponents.filter(({ key }) => this.covered() || key === 'field' || key === 'none'),
  );

  async ngOnInit(): Promise<void> {
    const store = this.injector.get(LOCAL_STORE, null);
    if (!store) return;
    // A history that cannot be read costs only the offer to race it.
    const runs = new RunRepositoryOnStore(store);
    const [run] = await runs.summaries().catch(() => []);
    if (!run || run.runningMs <= 0) return;
    this.last.set({ run, ghost: ghostChoice(run, runPoints(await runs.points(run.id))) });
  }

  /** Starts what is chosen. Answers false when the run screen did not open. */
  start(): Promise<boolean> {
    const { key, metres } = this.chosen();
    const against = this.opponents().some((item) => item.key === this.against())
      ? this.against()
      : 'field';
    const last = this.last();
    return this.starter.start({
      distanceM: metres,
      free: key === 'free',
      level: this.level(),
      size: 7,
      alone: against === 'ghost' || against === 'none',
      ghosts: last && (against === 'ghost' || against === 'both') ? [last.ghost] : [],
    });
  }
}
