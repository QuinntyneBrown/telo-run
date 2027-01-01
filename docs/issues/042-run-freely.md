# 042 — Run freely without a race

**Status:** Open · **Type:** Slice · **Journey:** J13 · **Effort:** 2 days

## Goal

The runner chooses a free run in race setup, alone or with company, and ends it when they like.

## Dependencies

- [034 — Choose the race](034-race-setup.md)

## Requirements

- [L2-036](../specs/L2.md#l2-036-choosing-a-run) AC1 (free run) and AC5
- [L2-041](../specs/L2.md#l2-041-choosing-ghosts) AC3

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

- The standings of a free run still show places among the runners. One lap of the course is not offered.
- The browser test was written with the code; a separate failing run was not made.
