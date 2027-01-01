# 008 — Replay recorded runs, find best efforts and correct distance

**Status:** Completed · **Type:** Slice · **Journey:** J08 · **Effort:** 1 day

## Goal

The pure calculations over a recorded run: where its ghost is at a moment, its fastest stretch of a distance, and the
runner's distance correction.

## Dependencies

- None

## Requirements

- [L2-012](../specs/L2.md#l2-012-matching-the-consoles-distance) AC2, AC3 and AC5 — the scaling and its confirmation
- [L2-042](../specs/L2.md#l2-042-replaying-the-recorded-pace) AC1 to AC4 — replay from points of running time
- [L2-080](../specs/L2.md#l2-080-best-efforts-and-race-results) AC2 — fastest continuous stretch

## Design

- [Race a ghost](../detailed-designs/racing/race-a-ghost/README.md)
- [Review run history](../detailed-designs/progress/review-run-history/README.md)
- [Match the console's distance](../detailed-designs/run/match-the-console-distance/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: no screen yet
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Storing points and showing the results belong to later issues. The tests were confirmed to fail with the source
  file removed, after the code was written.
