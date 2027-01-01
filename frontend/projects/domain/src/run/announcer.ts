import { placeSuffix } from '../metrics/text';

/** A place change is said no more often than this. */
const PLACE_EVERY_MS = 10_000;

export interface RaceMoment {
  state: string;
  runningMs: number;
  distanceM: number;
  place: number;
  size: number;
}

/** What a screen reader hears during a run, instead of every number as it changes (L2-103). */
export class Announcer {
  private started = false;
  private over = false;
  private marks = 0;
  private saidPlace = 0;
  private saidAtMs = 0;

  constructor(
    private readonly everyM: number,
    private readonly unit: 'kilometre' | 'mile',
  ) {}

  next({ state, runningMs, distanceM, place, size }: RaceMoment): string | null {
    const standing = size > 1 ? `${place}${placeSuffix(place)} of ${size}` : '';
    if (state === 'finished' || state === 'ended') {
      if (this.over) return null;
      this.over = true;
      return state === 'finished' && standing ? `Finished, ${standing}.` : 'Run over.';
    }
    if (state !== 'running') return null;
    const marks = Math.floor(distanceM / this.everyM);
    if (!this.started) {
      this.started = true;
      this.marks = marks;
      this.saidPlace = place;
      return 'Go.';
    }
    if (marks > this.marks) {
      this.marks = marks;
      this.saidPlace = place;
      this.saidAtMs = runningMs;
      const name = `${marks} ${this.unit}${marks === 1 ? '' : 's'}`;
      return standing ? `${name}. ${standing}.` : `${name}.`;
    }
    if (standing && place !== this.saidPlace && runningMs - this.saidAtMs >= PLACE_EVERY_MS) {
      this.saidPlace = place;
      this.saidAtMs = runningMs;
      return `${standing}.`;
    }
    return null;
  }
}
