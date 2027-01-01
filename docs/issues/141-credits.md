# 141 — Show credits and map sources

**Status:** Open · **Type:** Slice · **Journey:** J50 · **Effort:** 1 day

## Goal

One press from Home shows whose map, heights, pictures and models the course and the runners are made from.

## Dependencies

- [123 — Read privacy and help](123-privacy-and-help.md)

## Requirements

- [L2-051](../specs/L2.md#l2-051-sources-and-licences) AC4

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

- The list is written by hand from the two `LICENCE.md` files under `frontend/projects/world/assets/`.
- The same change stops race setup overwriting a press with the kept choices while they load.
- The browser test was written with the code; a separate failing run was not made.
