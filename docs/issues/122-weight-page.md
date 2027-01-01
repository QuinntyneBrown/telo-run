# 122 — Keep a weight log with a trend and a goal

**Status:** Open · **Type:** Slice · **Journey:** J12 · **Effort:** 2 days

## Goal

At `/weight` the runner adds weights and sees the 7-day trend, the total change and the way to a goal, in neutral words.

## Dependencies

- [115 — Keep the profile, weights, playlist, settings and devices](115-repositories.md)
- [119 — Choose chart ticks and sum a chart up in words](119-chart-helpers.md)

## Requirements

- [L2-075](../specs/L2.md#l2-075-weight-over-time) AC1 to AC4
- [L2-076](../specs/L2.md#l2-076-goal-trend-and-total-change)
- [L2-077](../specs/L2.md#l2-077-kind-words-no-medical-claims) AC1 and AC3, on this page

## Design

- [Store on the device](../detailed-designs/data/store-on-the-device/README.md)
- [Chart progress](../detailed-designs/progress/chart-progress/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Plain layout like the other screens. Steps 2 to 5 and 8 wait for the mocks and the design system.
- A goal can now be stored before a height is given: the profile's height may be empty.
- Using the newest weight for a run's calories (L2-075 AC5) belongs to the run.
