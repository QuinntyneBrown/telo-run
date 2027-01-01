/** One sentence when a run's heart rate is not all of one piece, and nothing otherwise (L2-048). */
export function heartNote(rows: readonly { bpm: number | null; source: string }[]): string | null {
  const first = rows.findIndex((row) => row.bpm !== null);
  if (first < 0) return null;
  const heard = rows.slice(first);
  const sources = [...new Set(heard.flatMap((row) => (row.bpm === null ? [] : [row.source])))];
  if (sources.length > 1)
    return `Heart rate came from more than one source: ${sources.join(' and ')}.`;
  return heard.some((row) => row.bpm === null) ? 'Heart rate was lost for part of this run.' : null;
}
