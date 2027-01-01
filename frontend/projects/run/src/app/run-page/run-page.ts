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
import { CourseLine, Icon, RunnerTable } from '@telo-run/components';
import {
  Announcer,
  clockText,
  distanceText,
  nextRival,
  paceInUnits,
  placeSuffix,
  type HeartRateView,
  type Standing,
} from '@telo-run/domain';
import { CourseView } from '../course-view/course-view';
import { EndQuestion } from '../end-question/end-question';
import { FinishDetails } from '../finish-details/finish-details';
import { FinishPanel } from '../finish-panel/finish-panel';
import { MetricSources } from '../metric-sources/metric-sources';
import { RunMusic } from '../run-music/run-music';
import { LastRace } from '../session/last-race';
import { Motion } from '../session/motion';
import { RunSession } from '../session/run-session';
import { UnitsChoice } from '../session/units-choice';

const noHeartRate: Record<(HeartRateView & { kind: 'none' })['reason'], string> = {
  notConnected: 'no band',
  signalLost: 'signal lost',
  noSkinContact: 'no contact',
  waiting: 'waiting',
};

const panels = {
  music: 'Music',
  field: 'Full field',
  sources: 'Where the numbers come from',
  details: 'Details',
};
type Panel = keyof typeof panels;

@Component({
  selector: 'tr-run-page',
  imports: [
    CourseLine,
    CourseView,
    EndQuestion,
    FinishDetails,
    FinishPanel,
    Icon,
    MetricSources,
    RouterLink,
    RunMusic,
    RunnerTable,
  ],
  providers: [RunSession, UnitsChoice],
  templateUrl: './run-page.html',
  styleUrl: './run-page.scss',
  host: {
    '(window:beforeunload)': 'warn($event)',
    '(document:keydown.p)': 'letter($event, "p")',
    '(document:keydown.m)': 'letter($event, "m")',
    '(document:keydown.escape)': 'closePanels()',
  },
})
export class RunPage {
  protected readonly session = inject(RunSession);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly motion = inject(Motion);
  protected readonly run = this.session.snapshot;
  private readonly choice = inject(UnitsChoice);
  private readonly units = this.choice.units;
  protected readonly free = this.session.distanceM === null;
  /** Nobody to race: how far you ran stands where your place would. */
  protected readonly alone = computed(() => this.free || this.run().standings.length < 2);
  protected readonly miles = computed(() => this.units() === 'imperial');
  protected readonly raceName = computed(() => {
    if (this.session.distanceM === null) return 'Free run';
    const [value, unit] = distanceText(this.session.distanceM, this.units()).split(' ');
    return `${Number(value)} ${unit} ${this.alone() ? 'on your own' : 'race'}`;
  });
  protected readonly asking = signal(false);
  /** One panel at a time, over the left of the course. */
  protected readonly panel = signal<Panel | null>(null);
  protected readonly panels = panels;
  protected readonly toldOfSleep = signal(false);
  protected readonly noCourse = signal(false);
  /** Each try makes a new scene. */
  protected readonly tries = signal(0);

  protected tryCourse(): void {
    this.noCourse.set(false);
    this.tries.update((count) => count + 1);
  }

  protected readonly over = computed(() => ['finished', 'ended'].includes(this.run().state));
  /** The last 400 metres of a race of 1 km or more (L2-045). */
  protected readonly finalStretch = computed(() => {
    const { distanceLeftM } = this.run();
    const long = (this.session.distanceM ?? 0) >= 1000;
    return long && !this.over() && distanceLeftM !== null && distanceLeftM <= 400;
  });
  protected readonly pace = computed(
    () => paceInUnits(this.run().paceSeconds, this.units()).split(' ')[0],
  );
  protected readonly left = computed(
    () =>
      distanceText(this.run().distanceLeftM ?? this.run().distanceM, this.units()).split(' ')[0],
  );
  protected readonly distance = computed(
    () => distanceText(this.run().distanceM, this.units()).split(' ')[0],
  );
  protected readonly time = computed(() => clockText(this.run().runningMs));
  protected readonly place = computed(() => {
    const place = this.run().standings.find(({ kind }) => kind === 'you')?.place ?? 1;
    return { place, suffix: placeSuffix(place), size: this.run().standings.length };
  });
  protected readonly gap = computed(() => {
    const rival = nextRival(this.run().standings);
    if (!rival) return null;
    const seconds = rival.gapSeconds?.toFixed(1);
    // Within a second, either of you can take the place.
    const close = seconds !== undefined && Number(seconds) < 1;
    return { seconds, close, text: `${rival.name} ${side(rival)}` };
  });
  protected readonly heartRate = computed(() => {
    const heartRate = this.session.heartRate();
    if (heartRate.kind === 'none') return { value: '—', source: noHeartRate[heartRate.reason] };
    const source = heartRate.source === 'simulated' ? 'simulated' : 'measured';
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

  protected toggle(panel: Panel): void {
    if (this.panel() === panel) return this.closePanels();
    this.opener = document.activeElement as HTMLElement | null;
    this.panel.set(panel);
    afterNextRender(() => document.querySelector<HTMLElement>('[data-panel] button')?.focus(), {
      injector: this.injector,
    });
  }

  /** The one line that is read aloud as it changes. */
  protected readonly message = computed(() => {
    const { state, countdown, speedKmh } = this.run();
    if (countdown !== null) return `${countdown}`;
    if (state === 'paused') return 'Paused. Everyone waits for you.';
    if (this.over()) return 'Keep walking for a while to cool down.';
    if (speedKmh > 0) return '';
    return this.motion.connected()
      ? 'You are standing still. The race goes on.'
      : 'No signal from your band, so you are not moving. It connects again by itself.';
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
    if (!this.panel()) return;
    this.panel.set(null);
    this.opener?.focus();
  }

  protected again(): void {
    this.panel.set(null);
    this.session.again();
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
