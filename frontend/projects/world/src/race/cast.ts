// Which of the built people a figure of the race is. Pink is yours alone.
import type { RunnerLook } from '@telo-run/domain';

export const PEOPLE = ['you', 'mateo', 'ingrid', 'kenji', 'amara', 'rosa', 'omar', 'finn'] as const;
export type Person = (typeof PEOPLE)[number];

/** `place` is the figure's place in the list of others, which never changes during a race. */
export function personFor(look: RunnerLook, place: number): Person {
  return look.kit === 0 ? 'you' : PEOPLE[1 + (place % (PEOPLE.length - 1))]!;
}
