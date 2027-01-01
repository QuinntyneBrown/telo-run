# 039 — Repeat the last run, and see miles while running

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 2 days

## Goal

Home repeats the last race in one press and races it as a ghost in one more. With imperial units, the run and finish
screens show miles.

## Dependencies

- [036 — Race a ghost of an earlier run](036-race-a-ghost.md)

## Requirements

- [L2-002](../specs/L2.md#l2-002-home-and-repeat-runs) AC2
- [L2-028](../specs/L2.md#l2-028-units) AC1 for distance and pace on the run and finish screens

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

- Speed stays in km/h, including its control, and gaps to other runners stay in metres.
- The browser tests were written with the code; a separate failing run was not made.
