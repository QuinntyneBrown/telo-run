# 161 — Use the approved navigation

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

Every screen outside a run has the logo and the five tabs of the approved design, along the bottom on a phone. Progress
has its three parts: Overview, Runs and bests, and Weight.

## Dependencies

- [151 — Use the approved colours, typeface and logo, by day and night](151-approved-colours-typeface-logo-and-night.md)

## Requirements

- [L2-112](../specs/L2.md) in part

## Design

- [The approved design](../designs.md), `Bar` and `SubNav` in `shared/approved/` (read only)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journeys keep their steps
- [x] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The tabs have no icons, and pages keep their older Home buttons.
- The screens under the tabs are not yet the approved layouts.
- The tests were written with the code; a separate failing run was not made.
