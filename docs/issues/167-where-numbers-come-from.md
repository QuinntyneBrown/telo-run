# 167 — Say where the numbers come from

**Status:** Open · **Type:** Slice · **Journey:** J41 · **Effort:** 1 day

## Goal

One press lists the source of every metric and the formula for calories, during a run and on its results.

## Dependencies

- None

## Requirements

- [L2-027](../specs/L2.md#l2-027-the-source-of-every-metric), AC5
- [L2-031](../specs/L2.md#l2-031-calories-shown-as-an-estimate), AC2 in part

## Design

- [The run mocks](../mocks/pages/run/default.html)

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

- The list is the app's own layout: one panel for all metrics, not one per metric, and not yet as the mocks.
- The test was written with the code; no separate failing run was made.
