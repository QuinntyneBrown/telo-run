# 002 — Start a race from Home and finish it

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 3 days

## Goal

From a clean checkout, one command starts the app. A new runner presses one button on Home, races seven simulated
runners over 5 km at the speed they set, and sees their place and time at the finish.

## Dependencies

- None

## Requirements

Only the criteria listed here belong to this issue. Later issues take the rest.

- [L2-107](../specs/L2.md#l2-107-angular-workspace-and-code-style) and
  [L2-108](../specs/L2.md#l2-108-from-a-clean-checkout) — workspace, and start from a clean checkout
- [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost) AC1 and AC2 — one press starts the first run
- [L2-010](../specs/L2.md#l2-010-setting-the-console-speed-by-hand) and
  [L2-011](../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed) — speed by hand, pace and distance
- [L2-032](../specs/L2.md#l2-032-starting-a-run), [L2-033](../specs/L2.md#l2-033-pausing-and-resuming) and
  [L2-034](../specs/L2.md#l2-034-ending-a-run) — start, pause, resume and end
- [L2-029](../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) — calories from speed, incline and weight
- [L2-037](../specs/L2.md#l2-037-levels-of-the-field), [L2-038](../specs/L2.md#l2-038-believable-pacing) and
  [L2-043](../specs/L2.md#l2-043-position-and-gaps) — the field, its pacing, places and gaps
- [L2-046](../specs/L2.md#l2-046-race-start) AC1 and [L2-047](../specs/L2.md#l2-047-race-finish) — moving start and finish
- [L2-024](../specs/L2.md#l2-024-simulated-band) — simulated band behind the band interface

## Design

- [Structure the workspace](../detailed-designs/platform/structure-the-workspace/README.md)
- [Start, pause and end a run](../detailed-designs/run/start-pause-and-end/README.md)
- [Set speed and incline](../detailed-designs/run/set-speed-and-incline/README.md)
- [Estimate calories](../detailed-designs/metrics/estimate-calories/README.md)
- [Race a simulated field](../detailed-designs/racing/race-a-simulated-field/README.md)
- [Show position and gaps](../detailed-designs/racing/show-position-and-gaps/README.md)
- [Build the race moments](../detailed-designs/racing/build-the-race-moments/README.md)
- [Simulate a band](../detailed-designs/band/simulate-a-band/README.md)
- [Start from Home](../detailed-designs/journey/start-from-home/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

- The owner said "Design is done" and "start building now" on 1 January 2027, while the design is being locked and the mocks are
  written. The screens here use the plain layout of [round 1](../designs.md#round-1-the-current-design).
- The 3D course and runners belong to another step, which works in `frontend/projects/world/`. This issue does not edit it.
- There is no treadmill connection.
