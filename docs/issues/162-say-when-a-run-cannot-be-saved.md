# 162 — Say when a run cannot be saved as it goes

**Status:** Open · **Type:** Slice · **Journey:** J39 · **Effort:** 1 day

## Goal

When saves fail during a run, the run goes on and one sentence says that it is not being saved.

## Dependencies

- [146 — Keep a run that could not be stored](146-keep-a-run-that-cannot-be-stored.md)

## Requirements

- [L2-086](../specs/L2.md#l2-086-when-storage-is-full) AC2

## Design

- The detailed designs under [data](../detailed-designs/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journey's share does not change
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Export and freeing space beside the message of an unstored finished run are still missing.
- The test was written with the code; a separate failing run was not made.
