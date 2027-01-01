# 116 — Keep the screen lit, notice sleep and load YouTube's script

**Status:** Completed · **Type:** Slice · **Journey:** J21 · **Effort:** 1 day

## Goal

The browser adapters a run and its music need: the screen wake lock, the rule that tells a device slept, and a loader
for YouTube's player script that can be tried again.

## Dependencies

- [112 — Play one YouTube entry and report what goes wrong](112-youtube-player-adapter.md)

## Requirements

- [L2-094](../specs/L2.md#l2-094-accurate-time) — the gap that means the device slept
- [L2-095](../specs/L2.md#l2-095-screen-stays-on) — holding and asking again
- [L2-072](../specs/L2.md#l2-072-when-youtube-cannot-play) AC4 — a blocked script can be tried again

## Design

- [Keep the run clock true](../detailed-designs/run/keep-the-run-clock-true/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start — N/A: no screen yet
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Nothing calls these yet.
