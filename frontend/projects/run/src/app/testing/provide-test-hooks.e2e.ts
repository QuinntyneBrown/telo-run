import type { EnvironmentProviders, Provider } from '@angular/core';
import { ErrorHandler, inject, provideEnvironmentInitializer } from '@angular/core';
import {
  COURSE_SCENE,
  EFFORT_SOURCE,
  MONOTONIC_CLOCK,
  SIMULATED_BAND,
  type CourseScene,
} from '@telo-run/api';
import { BrowserClock, ManualClock, openStore, SimulatedBand } from '@telo-run/infrastructure';
import { Motion } from '../session/motion';
import { OFFERS_SIMULATOR } from '../session/simulator';
import { RACE_SEED } from '../session/run-starter';

/** What a test may choose before the app starts. */
interface Choices {
  seed?: number;
  /** `manual`: time passes only when the test calls `pass`. */
  clock?: 'manual' | 'real';
  /** The 3D course: a stand-in that draws one box, unless `real` or a device that cannot draw it. */
  course?: 'stand-in' | 'real' | 'none';
  /** `band`: the steps of the simulated band move the runner. Otherwise the test sets the speed itself. */
  motion?: 'set' | 'band';
}

/** Draws nothing costly, and records what the run shows it. */
// 'none' cannot draw; 'slow' is still loading until the test lets it finish.
function standInScene(course: string | undefined, still: boolean): CourseScene {
  const opens = course !== 'none';
  const box = document.createElement('div');
  box.dataset['testid'] = 'course-scene';
  box.dataset['motion'] = still ? 'reduced' : 'full';
  return {
    open: async (host) => {
      if (course === 'slow')
        await new Promise<void>((done) => Object.assign(window, { courseLoaded: done }));
      if (opens) host.append(box);
      return opens;
    },
    show: (frame) => void (box.dataset['metres'] = String(Math.round(frame.you.metres))),
    close: () => box.remove(),
  };
}

/** Lets a test decide chance, time and the band's failures. Only the `e2e` build holds this file. */
export function provideTestHooks(): (Provider | EnvironmentProviders)[] {
  const page = window as { teloRunTest?: Choices };
  const choices = page.teloRunTest ?? {};
  const clock = choices.clock === 'manual' ? new ManualClock() : new BrowserClock();
  let speedKmh = 10;
  let legs = 0;
  return [
    { provide: OFFERS_SIMULATOR, useValue: true },
    ...(choices.motion === 'band'
      ? [
          {
            provide: EFFORT_SOURCE,
            useValue: { effort: () => ({ speedKmh: legs, inclinePercent: 0 }) },
          },
        ]
      : [
          {
            provide: Motion,
            useValue: {
              connected: () => true,
              ready: async () => 'connected',
              speedKmh: () => speedKmh,
              metres: () => null,
              useStride: async () => undefined,
            },
          },
        ]),
    ...(choices.course === 'real'
      ? []
      : [
          {
            provide: COURSE_SCENE,
            useValue: async (_tier: string, still: boolean) => standInScene(choices.course, still),
          },
        ]),
    { provide: RACE_SEED, useValue: () => choices.seed ?? 42 },
    { provide: MONOTONIC_CLOCK, useValue: clock },
    provideEnvironmentInitializer(() => {
      const band = inject(SIMULATED_BAND);
      const errors = inject(ErrorHandler);
      Object.assign((page.teloRunTest ??= {}), {
        openStore,
        fail: (message: string) => errors.handleError(new TypeError(message)),
        pass: (ms: number) => clock instanceof ManualClock && clock.pass(ms),
        speed: (kmh: number) => void (speedKmh = kmh),
        legs: (kmh: number) => void (legs = kmh),
        band: band instanceof SimulatedBand ? band.controls : undefined,
      });
    }),
  ];
}
