# 168 — Let the screen sleep when the run is over

**Status:** Open · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day

## Goal

The screen stays lit through a run, sleeps after its end or a ten minute pause, and the app says once when it cannot hold it.

## Dependencies

- None

## Requirements

- [L2-095](../specs/L2.md#l2-095-screen-stays-on)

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

- The tests failed first for the missing behaviour. The wake lock in them is a stand-in.
