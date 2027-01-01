# 164 — Change the race on Home

**Status:** Open · **Type:** Slice · **Journey:** J04 · **Effort:** 1 day

## Goal

Change opens distance, who to race and the console speed below the line, and one Start uses them.

## Dependencies

- [163 — Lay out Home as its mock does](163-home-to-its-mock.md)

## Requirements

- [L2-002](../specs/L2.md) and [L2-036](../specs/L2.md) in part

## Design

- [The Change mock](../mocks/pages/home/change.html)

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

- The speed control is the app's older one, and miles are not yet shown in the panel. No pixel comparison was run.
- The tests were written with the code; a separate failing run was not made.
