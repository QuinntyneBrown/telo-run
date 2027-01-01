const waits = [1000, 2000, 4000, 8000];

/** The wait before a numbered attempt to reconnect, from 1 (L2-008). */
export const retryDelay = (attempt: number): number => waits[attempt - 1] ?? 15_000;
