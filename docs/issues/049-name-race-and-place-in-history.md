# 049 — Name the race and place in the history

**Status:** Open · **Type:** Slice · **Journey:** J19 · **Effort:** 1 day

## Goal

Each run in the history says what was raced and the place taken, and an empty history offers to start one.

## Dependencies

- [048 — Name new bests, heart rate and sources on results](048-results-name-new-bests.md)

## Requirements

- [L2-078](../specs/L2.md#l2-078-run-history) AC1 and AC5
- [L2-080](../specs/L2.md#l2-080-best-efforts-and-race-results) AC4 in part

## Design

- The detailed designs under [progress](../detailed-designs/progress/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The level is not stored, and opening a run's full results (AC2) is not built.
- The browser test was written with the code; a separate failing run was not made.
