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
  readonly samples: number;
}

export const TIER_FACTS: Record<Tier, TierFacts> = {
  low: {
    pixels: 1,
    meadow: 0.22,
    trees: 0.5,
    stones: 0.35,
    ground: 48,
    shadows: { size: 1024, maps: 2, far: 60 },
    blur: false,
    bloom: false,
    close: 1,
    samples: 0,
  },
  medium: {
    pixels: 1,
    meadow: 0.5,
    trees: 0.7,
    stones: 0.6,
    ground: 64,
    shadows: { size: 1536, maps: 2, far: 90 },
    blur: true,
    bloom: true,
    close: 2,
    samples: 4,
  },
  high: {
    pixels: 1.5,
    meadow: 0.8,
    trees: 0.9,
    stones: 0.85,
    ground: 96,
    shadows: { size: 2048, maps: 3, far: 130 },
    blur: true,
    bloom: true,
    close: 3,
    samples: 4,
  },
  ultra: {
    pixels: 2,
    meadow: 1,
    trees: 1,
    stones: 1,
    ground: 96,
    shadows: { size: 3072, maps: 3, far: 170 },
    blur: true,
    bloom: true,
    close: 4,
    samples: 4,
  },
};
