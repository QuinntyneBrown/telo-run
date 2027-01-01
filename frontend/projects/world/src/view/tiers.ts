// How much of the scene a device draws. Every tier shows the same place, the same runners and the same shots.
export type Tier = 'low' | 'medium' | 'high' | 'ultra';
export const TIERS: readonly Tier[] = ['low', 'medium', 'high', 'ultra'];

export interface TierFacts {
  /** Most pixels drawn for each CSS pixel, each way. */
  readonly pixels: number;
  /** Shares of the full meadow, the full trees and the full stones, from 0 to 1. */
  readonly meadow: number;
  readonly trees: number;
  readonly stones: number;
  readonly ground: number;
  readonly shadows: { readonly size: number; readonly maps: number; readonly far: number };
  readonly blur: boolean;
  readonly bloom: boolean;
  /** Runners drawn in full before the simpler figures take over. */
  readonly close: number;
  /** Metres from the camera at which the plainest figure takes over. */
  readonly middle: number;
  /** Share of the layers of hair. */
  readonly hair: number;
  readonly samples: number;
}

export const TIER_FACTS: Record<Tier, TierFacts> = {
  low: {
    pixels: 1,
    meadow: 0.045,
    trees: 0.18,
    stones: 0.08,
    ground: 24,
    shadows: { size: 1536, maps: 1, far: 20 },
    blur: false,
    bloom: false,
    close: 1,
    middle: 5,
    hair: 0.2,
    samples: 0,
  },
  medium: {
    pixels: 1,
    meadow: 0.275,
    trees: 0.55,
    stones: 0.29,
    ground: 48,
    shadows: { size: 1536, maps: 2, far: 70 },
    blur: true,
    bloom: true,
    close: 2,
    middle: 20,
    hair: 0.4,
    samples: 4,
  },
  high: {
    pixels: 1.5,
    meadow: 0.42,
    trees: 0.7,
    stones: 0.8,
    ground: 64,
    shadows: { size: 2048, maps: 3, far: 120 },
    blur: true,
    bloom: true,
    close: 3,
    middle: 26,
    hair: 0.45,
    samples: 4,
  },
  ultra: {
    pixels: 2,
    meadow: 0.77,
    trees: 1,
    stones: 1,
    ground: 96,
    shadows: { size: 3072, maps: 3, far: 170 },
    blur: true,
    bloom: true,
    close: 4,
    middle: 36,
    hair: 1,
    samples: 4,
  },
};
