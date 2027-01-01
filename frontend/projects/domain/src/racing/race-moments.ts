import { clockText } from '../metrics/text';
import { nextRival } from './next-rival';
import type { Standing } from './standings';

const APART_MS = 5000;
const FINAL_M = 400;
const LONG_RACE_M = 1000;
const CLOSE_S = 3;
const CLOSE_FOR_MS = 10_000;
/** How long each shows, and how long it may wait for its turn. A pass that waits longer is no longer news. */
const shownMs = { final: 5000, pass: 3000, split: 5000 };
const waitsMs = { final: 15_000, pass: 5000, split: 15_000 };
type Kind = keyof typeof shownMs;
/** Highest rank first. */
const ranks: readonly Kind[] = ['final', 'pass', 'split'];

export interface MomentInput {
  state: string;
  runningMs: number;
  distanceM: number;
  raceM: number | null;
  /** A kilometre or a mile. */
  everyM: number;
  standings: readonly Standing[];
}

export interface Split {
  time: string;
  text: string;
}

export interface Moments {
  message: string | null;
  /** It takes the place of the gap, so that no more numbers show at once. */
  split: Split | null;
  /** Somebody has stayed within 3 seconds of you. */
  close: boolean;
}

interface Waiting {
  kind: Kind;
  says: string | Split;
  atMs: number;
}

const none: Moments = { message: null, split: null, close: false };

/** Turns what happens in a race into short messages, one at a time (L2-045). It is told the time, and never asks it. */
export class RaceMoments {
  private last: MomentInput | null = null;
  private waiting: readonly Waiting[] = [];
  private shown: (Waiting & { untilMs: number }) | null = null;
  private quietUntilMs = 0;
  private closeTo: { id: string; sinceMs: number } | null = null;
  private splitStartMs: number | null = null;
  private splitBefore: number | null = null;

  next(now: MomentInput): Moments {
    if (now.state !== 'running') return none;
    const { last } = this;
    this.last = now;
    if (last) this.notice(last, now);
    else if (now.distanceM < 1) this.splitStartMs = 0;
    return { ...this.show(now.runningMs), close: this.isClose(now) };
  }

  private notice(last: MomentInput, now: MomentInput): void {
    const wait = (kind: Kind, says: Waiting['says']) => {
      // Only the newest of a kind is news.
      const others = this.waiting.filter((one) => one.kind !== kind);
      this.waiting = [...others, { kind, says, atMs: now.runningMs }];
    };
    const pass = passed(last.standings, now.standings);
    if (pass) wait('pass', pass);
    if (now.raceM !== null && now.raceM >= LONG_RACE_M) {
      const line = now.raceM - FINAL_M;
      if (last.distanceM < line && now.distanceM >= line) wait('final', 'Final stretch');
    }
    const split = this.split(last, now);
    if (split) wait('split', split);
  }

  private split(last: MomentInput, now: MomentInput): Split | null {
    if (last.everyM !== now.everyM) this.splitStartMs = this.splitBefore = null;
    const marks = Math.floor(now.distanceM / now.everyM);
    const mark = marks * now.everyM;
    if (marks === 0 || last.distanceM >= mark) return null;
    // The moment of the mark itself, between two readings.
    const share = (mark - last.distanceM) / (now.distanceM - last.distanceM);
    const atMs = last.runningMs + share * (now.runningMs - last.runningMs);
    const began = this.splitStartMs;
    this.splitStartMs = atMs;
    // A run that was picked up in the middle of one has no time for it.
    if (began === null) return null;
    const seconds = Math.round((atMs - began) / 1000);
    const before = this.splitBefore;
    this.splitBefore = seconds;
    const name = `${now.everyM === 1000 ? 'Km' : 'Mile'} ${marks}`;
    return { time: clockText(seconds * 1000), text: name + difference(seconds, before) };
  }

  private show(nowMs: number): Pick<Moments, 'message' | 'split'> {
    if (this.shown && nowMs >= this.shown.untilMs) {
      this.quietUntilMs = this.shown.untilMs + APART_MS;
      this.shown = null;
    }
    this.waiting = this.waiting.filter(({ kind, atMs }) => nowMs - atMs < waitsMs[kind]);
    if (!this.shown && nowMs >= this.quietUntilMs) {
      const first = ranks
        .map((kind) => this.waiting.find((one) => one.kind === kind))
        .find((one) => one !== undefined);
      if (first) {
        this.shown = { ...first, untilMs: nowMs + shownMs[first.kind] };
        this.waiting = this.waiting.filter((one) => one !== first);
      }
    }
    const says = this.shown?.says ?? null;
    if (typeof says === 'string') return { message: says, split: null };
    return { message: null, split: says };
  }

  private isClose({ standings, runningMs }: MomentInput): boolean {
    const rival = nextRival(standings);
    if (!rival || rival.gapSeconds === null || rival.gapSeconds > CLOSE_S) {
      this.closeTo = null;
      return false;
    }
    if (this.closeTo?.id !== rival.id) this.closeTo = { id: rival.id, sinceMs: runningMs };
    return runningMs - this.closeTo.sinceMs >= CLOSE_FOR_MS;
  }
}

/** Who changed sides with you, in words. Of several, the one now nearest to you. */
function passed(before: readonly Standing[], now: readonly Standing[]): string | null {
  const place = (order: readonly Standing[], id?: string) =>
    order.findIndex((one) => (id === undefined ? one.kind === 'you' : one.id === id));
  const [was, is] = [place(before), place(now)];
  const crossed = now.filter(({ id, kind }, index) => {
    const then = place(before, id);
    return kind !== 'you' && then >= 0 && then < was !== index < is;
  });
  const distance = (one: Standing) => Math.abs(now.indexOf(one) - is);
  const [nearest] = crossed.sort((a, b) => distance(a) - distance(b));
  if (!nearest) return null;
  const ahead = now.indexOf(nearest) < is;
  if (nearest.kind !== 'ghost')
    return ahead ? `${nearest.name} passed you` : `You passed ${nearest.name}`;
  const date = nearest.name.replace(/^You, /, '');
  return ahead ? `Your run of ${date} passed you` : `You passed your run of ${date}`;
}

function difference(seconds: number, before: number | null): string {
  if (before === null) return '';
  if (seconds === before) return ', the same';
  return `, ${Math.abs(seconds - before)} s ${seconds < before ? 'faster' : 'slower'}`;
}
