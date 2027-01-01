// The live course for the app: draws whatever moment of a race it is shown, and picks the camera.
import type { CourseScene } from '@telo-run/api';
import type { FigureState, RaceFrame } from '@telo-run/domain';
import { Director } from './camera/director';
import type { Shot } from './camera/shots';
import { PEOPLE, personFor } from './race/cast';
import { placeOnStretch } from './race/stretch';
import type { RunnerNow } from './view/course-view';
import { CourseView } from './view/course-view';
import type { Tier } from './view/tiers';

export interface WorldChoices {
  /** Where the folders `place` and `runners` are. */
  readonly assets: string;
  readonly tier: Tier;
  /** One steady camera, for a runner who asked for less motion. */
  readonly still: boolean;
  readonly seed: number;
}

const LANE = 0.62;

export class CourseWorld implements CourseScene {
  private readonly choices: WorldChoices;
  private readonly director: Director;
  private view: CourseView | null = null;
  private closed = false;
  private began: number | null = null;
  private before = 0;
  private round = 0;

  constructor(choices: Partial<WorldChoices> = {}) {
    this.choices = {
      assets: 'assets/world',
      tier: 'medium',
      still: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      seed: 1,
      ...choices,
    };
    this.director = new Director(this.choices.seed, { still: this.choices.still });
  }

  async open(host: HTMLElement): Promise<boolean> {
    const { assets, tier } = this.choices;
    try {
      const view = await CourseView.open(host, { assets, tier, people: PEOPLE });
      if (this.closed) view.close();
      else this.view = view;
    } catch {
      this.view = null;
    }
    return this.view !== null;
  }

  /** Keeps one shot until it is let go with null. */
  hold(shot: Shot | null): void {
    this.director.hold(shot);
  }

  show(frame: RaceFrame): void {
    const { view } = this;
    if (!view) return;
    const now = performance.now() / 1000;
    this.began ??= now;
    const seconds = now - this.began;
    const passed = Math.min(Math.max(seconds - this.before, 0), 0.1);
    this.before = seconds;
    const { length } = view.path;
    const runner = (f: FigureState, place: number): RunnerNow | null => {
      const at = placeOnStretch(frame.you.metres, f.metres, length);
      return at.shown
        ? {
            id: f.id,
            person: personFor(f.look, place),
            metres: at.metres,
            lateral: Math.min(Math.max(0.2 + f.lane * LANE, -0.85), 0.85),
            ghost: f.ghost,
          }
        : null;
    };
    const you = runner(frame.you, 0);
    if (!you) return;
    const runners = [you, ...frame.others.map(runner)].filter((r) => r !== null);
    const { round } = placeOnStretch(frame.you.metres, frame.you.metres, length);
    if (round !== this.round) view.cut();
    this.round = round;
    const pace = Math.max(frame.you.speedKmh / 3.6, 1);
    const gaps = frame.others.map((f) => (f.metres - frame.you.metres) / pace);
    const choice = this.director.choose(seconds, {
      gapAhead: Math.min(...gaps.filter((g) => g > 0), Infinity),
      gapBehind: Math.min(...gaps.filter((g) => g <= 0).map((g) => -g), Infinity),
      gradient: view.path.at(you.metres).gradient,
      longView: false,
      remaining: frame.raceMetres === null ? Infinity : frame.raceMetres - frame.you.metres,
      surging: false,
    });
    const end =
      frame.raceMetres === null ? null : placeOnStretch(frame.you.metres, frame.raceMetres, length);
    view.draw({
      seconds,
      passed,
      runners,
      finish: end?.shown ? end.metres : null,
      you: you.id,
      shot: choice.shot,
      glide: choice.move === 'glide',
      still: this.choices.still,
    });
  }

  close(): void {
    this.closed = true;
    this.view?.close();
    this.view = null;
  }
}
