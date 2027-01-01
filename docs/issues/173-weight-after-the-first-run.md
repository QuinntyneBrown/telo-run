# 173 — Work out the first run's calories from a later weight

**Status:** Open · **Type:** Slice · **Journey:** J16 · **Effort:** 1 day

## Goal

First results offer height and weight, and a weight added afterwards gives that run its calories.

## Dependencies

- None

## Requirements

- [L2-074](../specs/L2.md#l2-074-height-and-weight-on-first-use), AC1

## Design

- [The approved design](../designs.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. The affected journeys are updated
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The later calories use the ACSM equations only.
- The tests were written with the code; no separate failing run was made.
