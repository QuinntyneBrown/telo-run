# 006 — Work out weight trend, change and body measures

**Status:** Completed · **Type:** Slice · **Journey:** J17 · **Effort:** 1 day

## Goal

The pure rules behind body details and the weight log: accepted ranges in both unit systems, one weight a day, the
seven-day trend, the total change, the goal and the neutral words for them.

## Dependencies

- None

## Requirements

- [L2-074](../specs/L2.md#l2-074-height-and-weight-on-first-use) AC2 and AC3 — ranges and decimal comma
- [L2-075](../specs/L2.md#l2-075-weight-over-time) AC2 to AC5 — the rules behind the log
- [L2-076](../specs/L2.md#l2-076-goal-trend-and-total-change) AC2 to AC4 — change, trend and the worked example
- [L2-077](../specs/L2.md#l2-077-kind-words-no-medical-claims) AC1 — neutral words

## Design

- [Follow weight over time](../detailed-designs/progress/follow-weight/README.md)
- [Keep height and weight](../detailed-designs/progress/keep-height-and-weight/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: J16 and J17 have no screen yet
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The forms, storage and charts belong to later issues. The tests were confirmed to fail with the two source files
  removed, after the code was written.
