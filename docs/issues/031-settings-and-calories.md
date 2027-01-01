# 031 — Choose units and body details, and estimate a run's calories

**Status:** Open · **Type:** Slice · **Journey:** J03 · **Effort:** 2 days

## Goal

At `/settings` the runner chooses units and gives height, weight and optionally birth year and sex. A saved weight gives
the next run its calorie estimate.

## Dependencies

- [015 — Keep the profile, weights, playlist, settings and devices](015-repositories.md)
- [029 — Store runs and show history and best efforts](029-run-history.md)

## Requirements

- [L2-028](../specs/L2.md#l2-028-units) AC2 to AC4, on settings and weight
- [L2-074](../specs/L2.md#l2-074-height-and-weight-on-first-use) AC1 in settings, AC2 to AC4 and AC6
- [L2-075](../specs/L2.md#l2-075-weight-over-time) AC5

## Design

- The detailed designs under [progress](../detailed-designs/progress/) and
  [estimate calories](../detailed-designs/metrics/estimate-calories/README.md)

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

- Imperial units apply on settings and weight only. The run, runs and progress screens still show kilometres.
- The browser tests were written with the code; a separate failing run was not made.
