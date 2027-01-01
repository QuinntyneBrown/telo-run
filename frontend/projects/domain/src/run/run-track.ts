interface Segment {
  fromMs: number;
  fromMetres: number;
  speedKmh: number;
}

const metresIn = (speedKmh: number, ms: number): number => (speedKmh * ms) / 3600;

/** The runner's own distance: the exact sum of each hand-set speed held for its own running time. */
export class RunTrack {
  private readonly segments: Segment[];

  constructor(speedKmh: number) {
    this.segments = [{ fromMs: 0, fromMetres: 0, speedKmh }];
  }

  /** Closes the current stretch at this running time and opens a new one. */
  setSpeed(atMs: number, speedKmh: number): void {
    const last = this.last();
    if (atMs <= last.fromMs) last.speedKmh = speedKmh;
    else if (speedKmh !== last.speedKmh)
      this.segments.push({ fromMs: atMs, fromMetres: this.distanceAt(atMs), speedKmh });
  }

  distanceAt(atMs: number): number {
    const segment = this.segments.findLast(({ fromMs }) => fromMs <= atMs);
    return segment ? segment.fromMetres + metresIn(segment.speedKmh, atMs - segment.fromMs) : 0;
  }

  /** The running time at which a distance was first reached, or would be at the last speed. Null: never. */
  timeAt(metres: number): number | null {
    if (metres <= 0) return 0;
    const segment = this.segments.findLast(({ fromMetres }) => fromMetres < metres) ?? this.last();
    return segment.speedKmh > 0
      ? segment.fromMs + ((metres - segment.fromMetres) * 3600) / segment.speedKmh
      : null;
  }

  private last(): Segment {
    return this.segments.at(-1) as Segment;
  }
}
