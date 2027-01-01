import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  Injector,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Button, CourseLine, RunnerTable, SpeedControl } from '@telo-run/components';
import {
  Announcer,
  distanceText,
  nextRival,
  paceInUnits,
  placeSuffix,
  type HeartRateView,
  type Standing,
} from '@telo-run/domain';
import { CourseView } from '../course-view/course-view';
import { EndQuestion } from '../end-question/end-question';
import { FinishPanel } from '../finish-panel/finish-panel';
import { MetricSources } from '../metric-sources/metric-sources';
import { RunMusic } from '../run-music/run-music';
import { LastRace } from '../session/last-race';
import { RunSession } from '../session/run-session';
import { UnitsChoice } from '../session/units-choice';

const noHeartRate: Record<(HeartRateView & { kind: 'none' })['reason'], string> = {
  notConnected: 'Not connected',
  signalLost: 'Signal lost',
  noSkinContact: 'No skin contact',
  waiting: 'Waiting',
};

@Component({
  selector: 'tr-run-page',
  imports: [
    Button,
    CourseLine,
    CourseView,
    EndQuestion,
    FinishPanel,
    MetricSources,
    RouterLink,
    RunMusic,
    RunnerTable,
    SpeedControl,
  ],
  providers: [RunSession, UnitsChoice],
  templateUrl: './run-page.html',
  styleUrl: './run-page.scss',
  host: {
    '(window:beforeunload)': 'warn($event)',
    '(document:keydown.p)': 'letter($event, "p")',
    '(document:keydown.m)': 'letter($event, "m")',
    '(document:keydown.escape)': 'closePanels()',
    '(document:keydown.arrowup)': 'arrow($event, 0.1)',
    '(document:keydown.arrowdown)': 'arrow($event, -0.1)',
  },
})
export class RunPage {
  protected readonly session = inject(RunSession);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  protected readonly run = this.session.snapshot;
  private readonly choice = inject(UnitsChoice);
  private readonly units = this.choice.units;
  protected readonly free = this.session.distanceM === null;
  protected readonly miles = computed(() => this.units() === 'imperial');
  protected readonly raceName = computed(() => {
    if (this.session.distanceM === null) return 'Free run';
    const [value, unit] = distanceText(this.session.distanceM, this.units()).split(' ');
    return `${Number(value)} ${unit} race`;
  });
  protected readonly asking = signal(false);
  protected readonly showsField = signal(false);
  protected readonly showsMusic = signal(false);
  protected readonly toldOfSleep = signal(false);
  protected readonly showsSources = signal(false);
  protected readonly noCourse = signal(false);
  /** Each try makes a new scene. */
  protected readonly tries = signal(0);

  protected tryCourse(): void {
    this.noCourse.set(false);
    this.tries.update((count) => count + 1);
  }

  protected readonly over = computed(() => ['finished', 'ended'].includes(this.run().state));
  protected readonly speed = computed(() => this.run().speedKmh.toFixed(1));
  protected readonly pace = computed(
    () => paceInUnits(this.run().paceSeconds, this.units()).split(' ')[0],
  );
  protected readonly left = computed(
    () =>
      distanceText(this.run().distanceLeftM ?? this.run().distanceM, this.units()).split(' ')[0],
  );
  protected readonly place = computed(() => {
    const place = this.run().standings.find(({ kind }) => kind === 'you')?.place ?? 1;
    return { place, suffix: placeSuffix(place), size: this.run().standings.length };
  });
  protected readonly gap = computed(() => {
    const rival = nextRival(this.run().standings);
    return rival && { seconds: rival.gapSeconds?.toFixed(1), text: `${rival.name} ${side(rival)}` };
  });
  protected readonly heartRate = computed(() => {
    const heartRate = this.session.heartRate();
    if (heartRate.kind === 'none') return { value: '—', source: noHeartRate[heartRate.reason] };
    const source = heartRate.source === 'simulated' ? 'Simulated' : heartRate.device;
    return { value: `${heartRate.bpm}`, source };
  });
  protected readonly heartRateDevice = computed(() => {
    const heartRate = this.session.heartRate();
    if (heartRate.kind === 'none') return 'none';
    return heartRate.source === 'simulated' ? 'simulated' : heartRate.device;
  });
  protected readonly rows = computed(() =>
    this.run().standings.map((standing) => ({ ...standing, value: gapText(standing) })),
  );

  /** What was last said of the race. The numbers themselves are never read out (L2-103). */
  protected readonly spoken = signal('');
  private announcer: Announcer | null = null;
  private opener: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const { state, runningMs, distanceM } = this.run();
      const { place, size } = this.place();
      const miles = this.miles();
      untracked(() => {
        // A run started again is spoken of afresh.
        if (state === 'countdown') this.announcer = null;
        this.announcer ??= new Announcer(miles ? 1609.344 : 1000, miles ? 'mile' : 'kilometre');
        const line = this.announcer.next({ state, runningMs, distanceM, place, size });
        if (line) this.spoken.set(line);
      });
    });
  }

  protected toggle(panel: 'music' | 'field' | 'sources'): void {
    const show = {
      music: this.showsMusic,
      field: this.showsField,
      sources: this.showsSources,
    }[panel];
    if (show()) return this.closePanels();
    this.opener = document.activeElement as HTMLElement | null;
    show.set(true);
    afterNextRender(() => document.querySelector<HTMLElement>('[data-panel] button')?.focus(), {
      injector: this.injector,
    });
  }

  /** The one line that is read aloud as it changes. */
  protected readonly message = computed(() => {
    const { state, countdown } = this.run();
    if (countdown !== null) return `${countdown}`;
    if (state === 'paused') return 'Paused. Stop the belt at the console.';
    return this.over() ? 'Slow the belt at the console, then walk for a while.' : '';
  });

  /** A run in progress is left only once the runner has ended it. */
  mayLeave(): boolean {
    if (!this.inProgress()) return true;
    this.asking.set(true);
    return false;
  }

  /** Asks the browser for its leave warning before the tab closes or reloads. */
  protected warn(event: Event): void {
    if (this.inProgress()) event.preventDefault();
  }

  private inProgress(): boolean {
    return ['running', 'paused', 'resuming'].includes(this.run().state);
  }

  /** Counts down against the run just finished (L2-048). The run screen is made anew. */
  protected async raceThis(id: string): Promise<void> {
    const race = this.injector.get(LastRace);
    await this.router.navigateByUrl('/', { skipLocationChange: true });
    await race.ghost(id);
  }

  protected closePanels(): void {
    if (!this.showsField() && !this.showsMusic() && !this.showsSources()) return;
    this.showsField.set(false);
    this.showsMusic.set(false);
    this.showsSources.set(false);
    this.opener?.focus();
  }

  protected answer(answer: 'end' | 'back'): void {
    this.asking.set(false);
    if (answer === 'end') this.session.end();
  }

  /** P pauses or resumes, and M goes to the music controls (L2-100). */
  protected letter(event: Event, key: 'p' | 'm'): void {
    const { ctrlKey, metaKey, altKey, target } = event as KeyboardEvent;
    const typing = target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
    if (ctrlKey || metaKey || altKey || typing || !this.choice.shortcuts()) return;
    if (this.asking() || this.over()) return;
    event.preventDefault();
    if (key === 'm') this.toggle('music');
    else if (this.run().state === 'paused') this.session.resume();
    else this.session.pause();
  }

  /** The arrow keys change the speed, unless a question is open or the key belongs to something else. */
  protected arrow(event: Event, kmh: number): void {
    const { ctrlKey, metaKey, altKey, shiftKey } = event as KeyboardEvent;
    if (ctrlKey || metaKey || altKey || shiftKey || this.asking() || this.over()) return;
    event.preventDefault();
    this.session.step(kmh);
  }
}

function side({ gapMetres, place }: Standing): 'ahead' | 'behind' {
  return gapMetres > 0 || (gapMetres === 0 && place === 1) ? 'ahead' : 'behind';
}

function gapText(standing: Standing): string {
  const { kind, gapSeconds, gapMetres } = standing;
  if (kind === 'you') return '';
  if (gapSeconds === null) return '—';
  const metres = Math.round(Math.abs(gapMetres));
  return `${gapSeconds.toFixed(1)} s, ${metres} m ${side(standing)}`;
}
