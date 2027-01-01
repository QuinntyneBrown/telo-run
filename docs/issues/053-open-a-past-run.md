# 053 — Open a past run's results

**Status:** Open · **Type:** Slice · **Journey:** J19 · **Effort:** 1 day

## Goal

A run in the history opens its results, with speed and heart rate over the run, splits and sources.

## Dependencies

- [031 — Set units and body details, and see calories](031-settings-and-calories.md)

## Requirements

- [L2-078](../specs/L2.md#l2-078-run-history) AC2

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

- The field with its times and gaps is not stored, so a past race shows only your place.
- The heart rate chart has no browser test.
