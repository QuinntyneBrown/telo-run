import type { RunState } from '../run/run-engine';
import type { RunnerLook } from './runner-look';

/** One figure at one moment. The world turns metres and lane into a place on the course. */
export interface FigureState {
  id: string;
  name: string;
  /** Race metres from the start line. Below 0 while the field runs up to it, and beyond the distance after the finish. */
  metres: number;
  /** 0 is the runner's own lane. Others are beside it, to the left below 0. Lanes never change during a race. */
  lane: number;
  /** 0 while the run is held. The stride follows the metres a figure moves, so that no foot slides. */
  speedKmh: number;
  look: RunnerLook;
  ghost: boolean;
}

/** What every view of a race draws. A view reads it and never changes the run. */
export interface RaceFrame {
  state: RunState;
  /** Running time in milliseconds, without pauses. */
  runningMs: number;
  raceMetres: number | null;
  you: FigureState;
  others: readonly FigureState[];
}
