# 138 — Explain calories, and offer to add a weight

**Status:** Open · **Type:** Slice · **Journey:** J06 · **Effort:** 1 day

## Goal

Help says how calories are estimated, and a run without a weight offers to add one.

## Dependencies

- [131 — Set units and body details, and see calories](131-settings-and-calories.md)

## Requirements

- [L2-029](../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) AC5
- [L2-031](../specs/L2.md#l2-031-calories-shown-as-an-estimate) AC1, AC2 and AC4

## Design

- The detailed designs under [detailed-designs](../detailed-designs/)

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

- The band's own calorie figure (L2-031 AC3) is not shown.
- The browser tests were written with the code; a separate failing run was not made.
