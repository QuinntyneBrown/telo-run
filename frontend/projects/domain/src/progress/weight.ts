/** A calendar day as `YYYY-MM-DD`, in the runner's own time zone. */
export type LocalDate = string;

export interface WeightEntry {
  date: LocalDate;
  kg: number;
}

export interface WeightSummary {
  changeKg: number | null;
  since: LocalDate | null;
  toGoalKg: number | null;
}

export type AddWeightResult =
  { kind: 'added'; log: WeightEntry[]; replaced: boolean } | { kind: 'inTheFuture' };

type Log = readonly WeightEntry[];

const dayNumber = (date: LocalDate): number => Date.parse(`${date}T00:00:00Z`) / 86_400_000;
const byDate = (left: WeightEntry, right: WeightEntry) => left.date.localeCompare(right.date);
const sorted = (log: Log): WeightEntry[] => [...log].sort(byDate);
/** Sums of decimals drift; stored kilograms are exact to a gram. */
const toGrams = (kg: number): number => Math.round(kg * 1000) / 1000;

export function addWeight(log: Log, entry: WeightEntry, today: LocalDate): AddWeightResult {
  if (entry.date > today) return { kind: 'inTheFuture' };
  const others = log.filter((other) => other.date !== entry.date);
  return { kind: 'added', log: sorted([...others, entry]), replaced: others.length < log.length };
}

export const deleteWeight = (log: Log, date: LocalDate): WeightEntry[] =>
  log.filter((entry) => entry.date !== date);

/** For each day with a weight, the average of the weights of that day and the six before it. */
export function weightTrend(log: Log): WeightEntry[] {
  const entries = sorted(log);
  return entries.map(({ date }) => {
    const day = dayNumber(date);
    const week = entries.filter((entry) => {
      const age = day - dayNumber(entry.date);
      return age >= 0 && age < 7;
    });
    const total = week.reduce((sum, entry) => sum + entry.kg, 0);
    return { date, kg: toGrams(total / week.length) };
  });
}

export function weightSummary(log: Log, goalKg: number | null): WeightSummary {
  const entries = sorted(log);
  const first = entries[0];
  const newest = entries.at(-1);
  const changed = entries.length > 1 && first && newest;
  return {
    changeKg: changed ? toGrams(newest.kg - first.kg) : null,
    since: changed ? first.date : null,
    toGoalKg: goalKg !== null && newest ? toGrams(Math.max(0, newest.kg - goalKg)) : null,
  };
}

export function weightOn(log: Log, date: LocalDate): number | null {
  return (
    sorted(log)
      .filter((entry) => entry.date <= date)
      .at(-1)?.kg ?? null
  );
}

/** Neutral words for both directions: no colour, arrow or judgement (L2-077). `change` is in the given unit. */
export function describeChange(change: number, since: string, unit: string): string {
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return `The same as on ${since}`;
  return `${Math.abs(rounded).toFixed(1)} ${unit} ${rounded < 0 ? 'less' : 'more'} since ${since}`;
}

export function describeGoal(toGoal: number, unit: string): string {
  return toGoal > 0 ? `${toGoal.toFixed(1)} ${unit} to your goal` : 'You are at your goal';
}
