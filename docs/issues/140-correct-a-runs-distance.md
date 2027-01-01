# 140 — Correct a run's distance to the console

**Status:** Open · **Type:** Slice · **Journey:** J22 · **Effort:** 2 days

## Goal

In the history the runner enters the distance the console showed. The run, its pace, bests and ghost follow, and
undoing gives back the recording exactly.

## Dependencies

- [129 — Keep each run and show the history](129-run-history.md)

## Requirements

- [L2-012](../specs/L2.md#l2-012-matching-the-consoles-distance) AC2, AC3, AC4 (the label) and AC5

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

- The offer on the results screen (AC1) is not built. Stored calories are not rescaled.
- The browser tests were written with the code; a separate failing run was not made.
