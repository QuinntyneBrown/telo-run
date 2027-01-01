# 144 — Show splits, and race the run just finished

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days

## Goal

Results list a split for each kilometre or mile, offer to race this run as the main action, and link to progress.

## Dependencies

- [139 — Repeat the last run, and see miles while running](139-repeat-the-last-run.md)

## Requirements

- [L2-048](../specs/L2.md#l2-048-results) AC1 (splits), AC3 and AC5

## Design

- The detailed designs under [racing](../detailed-designs/racing/)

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

- Heart rate, new best efforts and each metric's source are not yet on the results (AC1, AC2, AC4).
- The browser tests were written with the code; a separate failing run was not made.
