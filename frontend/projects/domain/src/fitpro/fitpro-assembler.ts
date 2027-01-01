import { FITPRO_FACTS } from './fitpro-facts';

const longest = 512;

/** Joins notifications into whole frames by the length field. Bytes that cannot be a frame are counted. */
export class FitProAssembler {
  /** How many pieces of data were dropped. Shown only in diagnostics. */
  rejected = 0;
  private held: number[] = [];

  push(data: Uint8Array): Uint8Array[] {
    const frames: Uint8Array[] = [];
    // A new header while a frame is incomplete means the rest of that frame was lost.
    if (this.held.length > 0 && data[0] === FITPRO_FACTS.header && this.isWhole(data)) {
      this.held = [];
      this.rejected++;
    }
    this.held.push(...data);
    while (this.held.length > 0) {
      if (this.held[0] !== FITPRO_FACTS.header) {
        this.drop();
        break;
      }
      if (this.held.length < 3) break;
      const total = (((this.held[1] ?? 0) << 8) | (this.held[2] ?? 0)) + 3;
      if (total > longest) {
        this.drop();
        break;
      }
      if (this.held.length < total) break;
      frames.push(Uint8Array.from(this.held.splice(0, total)));
    }
    return frames;
  }

  private isWhole(data: Uint8Array): boolean {
    return data.length >= 3 && (((data[1] ?? 0) << 8) | (data[2] ?? 0)) + 3 === data.length;
  }

  private drop(): void {
    this.held = [];
    this.rejected++;
  }
}
