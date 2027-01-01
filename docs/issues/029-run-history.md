# 029 — Store runs and show history and best efforts

**Status:** Open · **Type:** Slice · **Journey:** J07 · **Effort:** 2 days

## Goal

A finished or ended run is stored with a point each second. At `/runs` the runner sees past runs and best efforts, and
deletes one with an undo.

## Dependencies

- [008 — Replay recorded runs, find best efforts and correct distance](008-ghost-replay-best-efforts-and-correction.md)
- [020 — Export, import and delete the runner's data](020-export-import-delete.md)

## Requirements

- [L2-034](../specs/L2.md#l2-034-ending-a-run) AC2, the storing
- [L2-080](../specs/L2.md#l2-080-best-efforts-and-race-results) AC1 to AC3

## Design

- The detailed designs under [progress](../detailed-designs/progress/)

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

- The run session gained a recorder and one call to store the run. A run with under 1 m is not stored.
- Asking whether to keep a short run (L2-034 AC3), a run left by closing the page, race places and results are not here.
- The browser test was written with the code; a separate failing run was not made.
