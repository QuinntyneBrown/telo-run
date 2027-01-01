/** A small repeatable generator (mulberry32). The same seed always gives the same race. */
export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** A whole number from 0 to 4,294,967,295. */
  whole(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let mixed = this.state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return (mixed ^ (mixed >>> 14)) >>> 0;
  }

  between(low: number, high: number): number {
    return low + (this.whole() / 2 ** 32) * (high - low);
  }

  shuffled<T>(values: readonly T[]): T[] {
    return values
      .map((value) => ({ value, order: this.whole() }))
      .sort((a, b) => a.order - b.order)
      .map(({ value }) => value);
  }
}
