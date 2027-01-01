# 030 — Chart performance over time

**Status:** Open · **Type:** Slice · **Journey:** J15 · **Effort:** 2 days

## Goal

At `/progress` the runner sees distance, time, pace and heart rate from their stored runs, each with a sentence and a
table.

## Dependencies

- [019 — Choose chart ticks and sum a chart up in words](019-chart-helpers.md)
- [029 — Store runs and show history and best efforts](029-run-history.md)

## Requirements

- [L2-079](../specs/L2.md#l2-079-performance-over-time) AC1 to AC3, AC5 and AC7
- [L2-081](../specs/L2.md#l2-081-charts-everyone-can-read) AC1, AC2 and AC4

## Design

- [Chart progress](../detailed-designs/progress/chart-progress/README.md)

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

- Calories stay empty because no weight reaches a run yet. Weight on the same time axis (L2-079 AC4) and the choice
  to include simulated heart rate (AC6) are not built.
- The browser test was written with the code; a separate failing run was not made.
