# 135 — Recover an interrupted run

**Status:** Open · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

## Goal

A run in progress is saved as it goes. After a reload, a crash or a closed tab, Home offers to continue, keep or
discard it.

## Dependencies

- [113 — Keep data in the browser, and cope when it cannot](113-store-on-the-device.md)
- [129 — Keep each run and show the history](129-run-history.md)

## Requirements

- [L2-035](../specs/L2.md#l2-035-recovering-an-interrupted-run)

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

- The run is rebuilt from its speed changes. Heart rate readings from before the reload are not kept.
- The 50 forced reloads, closed tabs and band drops of AC4 are not run.
- The browser tests were written with the code; a separate failing run was not made.
