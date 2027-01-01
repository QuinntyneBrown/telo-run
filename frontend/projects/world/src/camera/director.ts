// Picks the shot, so the runner never has to. What happens in the race comes first: a rival close ahead, a climb or a long view,
// the last stretch. Otherwise Chase is home, and Side, Front and Ground take turns. It is pure: time and the race go in.
import type { Shot } from './shots';

export interface DirectorView {
  /** Seconds to the next runner ahead and behind. */
  readonly gapAhead: number;
  readonly gapBehind: number;
  /** Metres of rise for each metre ahead. */
  readonly gradient: number;
  readonly longView: boolean;
  /** Metres to the finish. */
  readonly remaining: number;
  readonly surging: boolean;
  /** Shots that something stands in the way of now. */
  readonly blocked?: readonly Shot[];
}

export interface Choice {
  readonly shot: Shot;
  /** A cut between shots on opposite sides, a glide between near ones. */
  readonly move: 'cut' | 'glide';
}

const SHORTEST = 6;
const LONGEST = 20;
const CLOSE_SECONDS = 3;
const CLIMB = 0.035;
const LAST_METRES = 400;
/** A moment of the same kind is not shown again for this long, or the race would be one long Duel. */
const REST: Record<string, number> = { duel: 45, sky: 60, finish: 0 };
const TURNS: readonly Shot[] = ['side', 'front', 'ground'];
const NEAR: readonly (readonly [Shot, Shot])[] = [
  ['chase', 'ground'],
  ['chase', 'duel'],
  ['chase', 'sky'],
];

export class Director {
  private shot: Shot = 'chase';
  private move: Choice['move'] = 'cut';
  private since = 0;
  private until: number;
  private held: Shot | null = null;
  private readonly last = new Map<Shot, number>();
  private before = { close: false, climb: false, view: false, end: false };
  private readonly still: boolean;
  private seed: number;

  constructor(seed: number, { still = false }: { still?: boolean } = {}) {
    this.seed = seed >>> 0;
    this.still = still;
    this.until = this.between(12, 18);
  }

  /** Keeps one shot until it is let go with null. */
  hold(shot: Shot | null): void {
    this.held = shot;
  }

  choose(seconds: number, view: DirectorView): Choice {
    if (this.still) return { shot: 'chase', move: 'cut' };
    if (this.held) return this.take(this.held, seconds, LONGEST);
    const open = (shot: Shot): boolean => !view.blocked?.includes(shot);
    const event = this.event(view);
    const played = seconds - this.since;
    if (
      event &&
      event !== this.shot &&
      open(event) &&
      seconds - (this.last.get(event) ?? -Infinity) >= (REST[event] ?? 0)
    )
      this.next = event;
    if (played >= SHORTEST && this.next) {
      const shot = this.next;
      this.next = null;
      return this.take(shot, seconds, shot === 'duel' ? 9 : 11);
    }
    if (played >= this.until || (!open(this.shot) && played >= SHORTEST)) {
      if (this.shot !== 'chase') return this.take('chase', seconds, this.between(12, 19));
      const turn = this.turn(view, open);
      if (turn) return this.take(turn, seconds, this.between(6.5, 9));
      this.since = seconds;
    }
    return { shot: this.shot, move: this.move };
  }

  private next: Shot | null = null;

  /** Something that has just begun, not something that goes on. */
  private event(view: DirectorView): Shot | null {
    const now = {
      close: view.gapAhead < CLOSE_SECONDS,
      climb: view.gradient > CLIMB,
      view: view.longView,
      end: view.remaining < LAST_METRES,
    };
    const was = this.before;
    this.before = now;
    if (now.end && !was.end) return 'finish';
    if (now.close && !was.close) return 'duel';
    if ((now.climb && !was.climb) || (now.view && !was.view)) return 'sky';
    return null;
  }

  private turn(view: DirectorView, open: (shot: Shot) => boolean): Shot | null {
    const waiting = TURNS.filter(open).sort(
      (a, b) => (this.last.get(a) ?? -Infinity) - (this.last.get(b) ?? -Infinity),
    );
    if (view.surging && waiting.includes('ground')) return 'ground';
    if (view.gapBehind < CLOSE_SECONDS && waiting[0] !== 'ground' && waiting.includes('front'))
      return 'front';
    return waiting[0] ?? null;
  }

  private take(shot: Shot, seconds: number, hold: number): Choice {
    if (shot !== this.shot) {
      this.last.set(this.shot, seconds);
      this.move = NEAR.some((pair) => pair.includes(shot) && pair.includes(this.shot))
        ? 'glide'
        : 'cut';
      this.shot = shot;
      this.since = seconds;
      this.until = hold;
    }
    return { shot: this.shot, move: this.move };
  }

  private between(low: number, high: number): number {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return low + (high - low) * (this.seed / 4294967296);
  }
}
