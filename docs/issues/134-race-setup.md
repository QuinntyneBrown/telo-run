# 134 — Choose the race

**Status:** Open · **Type:** Slice · **Journey:** J05 · **Effort:** 2 days

## Goal

At `/race` the runner chooses distance, level, number of simulated runners and speed, and the choices are kept.

## Dependencies

- [002 — Start a race from Home and finish it](002-first-running-slice.md)
- [113 — Keep data in the browser, and cope when it cannot](113-store-on-the-device.md)

## Requirements

- [L2-036](../specs/L2.md#l2-036-choosing-a-run) AC1 without a free run or a lap, AC2, AC4 and AC6
- [L2-037](../specs/L2.md#l2-037-levels-of-the-field) AC1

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

- A free run and one lap of the course are not built. Ghosts and "around my pace" came with 036 and after.
- The browser tests were written with the code; a separate failing run was not made.
