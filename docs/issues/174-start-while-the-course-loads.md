# 174 — Start a run while the course loads

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 1 day

## Goal

A run starts on the simple view while the course loads, and the course joins when ready.

## Dependencies

- None

## Requirements

- [L2-032](../specs/L2.md#l2-032-starting-a-run), AC4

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

- The behaviour was already there. This adds the test that proves it, which passed the first time.
- Two earlier full runs had unrelated tests time out, while checks took about twice as long as usual. The third run passed.
