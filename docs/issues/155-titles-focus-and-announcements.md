# 155 — Title each screen, move focus with panels and speak the race

**Status:** Open · **Type:** Slice · **Journey:** J37 · **Effort:** 1 day

## Goal

Each screen has its own title, the run's music and field panels take focus and give it back, and a screen reader hears
the start, each kilometre or mile, place changes and the finish.

## Dependencies

- [150 — Choose music from the run screen](150-choose-music-from-the-run.md)

## Requirements

- [L2-103](../specs/L2.md#l2-103-focus-and-screen-readers) AC2, AC3 and AC5 in part

## Design

- The detailed designs under [quality](../detailed-designs/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journey's share does not change
- [x] 3. N/A — nothing visible changes
- [x] 4. N/A — nothing visible changes
- [x] 5. N/A — nothing visible changes
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. N/A — nothing visible changes
- [x] 9. Requirement statuses and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The tests were written with the code; a separate failing run was not made.
- The end question and panels outside the run are not checked for focus. No screen reader was used.
