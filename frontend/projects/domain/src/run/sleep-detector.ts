export interface Beat {
  number: number;
  /** The worker's own time. Late delivery to a slowed page therefore makes no gap. */
  at: number;
}

const GAP_MS = 5000;

/** The time of the last heartbeat when the device slept or froze the page since it, else null. */
export const sleptAt = (last: Beat | null, next: Beat): number | null =>
  last && next.at - last.at > GAP_MS ? last.at : null;
