// The course holds one real stretch of the lap so far. A longer race runs it again and again, and the camera cuts when it does.
export interface StretchPlace {
  /** Metres along the stretch. */
  readonly metres: number;
  /** How many times you have run the stretch. */
  readonly round: number;
  /** False for someone beyond either end. */
  readonly shown: boolean;
}

/** Kept clear at both ends, for the camera and for those just ahead or behind. */
const ROOM = 45;

export function placeOnStretch(you: number, metres: number, length: number): StretchPlace {
  const once = length - ROOM * 2;
  const round = Math.max(Math.floor(you / once), 0);
  const at = ROOM + metres - round * once;
  return { metres: at, round, shown: at > 1 && at < length - 1 };
}
