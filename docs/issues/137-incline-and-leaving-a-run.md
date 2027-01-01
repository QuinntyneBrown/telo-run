# 137 — Set the incline, and leave a run safely

**Status:** Open · **Type:** Slice · **Journey:** J39 · **Effort:** 2 days

## Goal

The runner sets the incline shown on the console. Going back or closing the tab asks first, a second tab offers no
start, and the screen stays lit.

## Dependencies

- [135 — Recover an interrupted run](135-recover-an-interrupted-run.md)

## Requirements

- [L2-003](../specs/L2.md#l2-003-leaving-and-returning-during-a-run)
- [L2-013](../specs/L2.md#l2-013-setting-the-incline-by-hand) AC1 and AC2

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

- The browser's leave warning and the screen wake lock are not checked by a browser test, or on a device.
- A browser without the Web Locks API cannot tell that another tab is running.
- The browser tests were written with the code; a separate failing run was not made.
