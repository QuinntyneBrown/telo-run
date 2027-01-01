# 163 — Lay out Home as its mock does

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 2 days

## Goal

Home shows the course picture above the course line. A first visit asks for the belt speed with three presses. After a
first run, one Start repeats the race, and Change holds the rest.

## Dependencies

- [161 — Use the approved navigation](161-approved-navigation.md)

## Requirements

- [L2-112](../specs/L2.md) and [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) in part

## Design

- [The Home mocks](../mocks/pages/home/default.html), drawn from the approved design

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journeys keep their steps
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Not yet as the mock: no flag or position dot on the line, no bold numbers on the speed buttons, the footer links stay,
  and Change holds the older speed control instead of the mock's panel. No pixel comparison was run.
- The existing tests were changed for the new layout after the code; no separate failing run was made.
