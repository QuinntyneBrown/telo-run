# 169 — Ask before keeping a very short run

**Status:** Open · **Type:** Slice · **Journey:** J06 · **Effort:** 1 day

## Goal

A run ended within 60 seconds or 100 metres is stored only when the runner chooses to keep it.

## Dependencies

- None

## Requirements

- [L2-034](../specs/L2.md#l2-034-ending-a-run), AC3

## Design

- [The approved design](../designs.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. The affected journeys are updated
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The test was written with the code; no separate failing run was made.
- A short run that is neither kept nor discarded stays as an unfinished run, which Home offers to continue or discard.
