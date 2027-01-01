# 036 — Race a ghost of an earlier run

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

## Goal

The runner races up to three kept runs, chosen in race setup or with "Race it" in the history.

## Dependencies

- [029 — Keep each run and show the history](029-run-history.md)
- [034 — Choose the race](034-race-setup.md)

## Requirements

- [L2-041](../specs/L2.md#l2-041-choosing-ghosts) AC1, AC2, AC4 and AC5 from the history and race setup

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

- A free run with ghosts (AC3) and "Race it" on the results screen are not built.
- A ghost has no look of its own on the course yet.
- The browser tests were written with the code; a separate failing run was not made.
