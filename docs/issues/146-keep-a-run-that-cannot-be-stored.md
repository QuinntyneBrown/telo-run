# 146 — Keep a finished run that cannot be stored

**Status:** Open · **Type:** Slice · **Journey:** J35 · **Effort:** 1 day

## Goal

When storing a finished run fails, the app says so, keeps the run in memory and offers to try again.

## Dependencies

- [135 — Recover an interrupted run](135-recover-an-interrupted-run.md)

## Requirements

- [L2-086](../specs/L2.md#l2-086-when-storage-is-full) AC1

## Design

- The detailed designs under [data](../detailed-designs/data/)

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

- Export and freeing space are not offered beside the message, and a failed save during a run is not reported.
- The browser test was written with the code; a separate failing run was not made.
