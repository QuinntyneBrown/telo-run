# 047 — Prove offline use and a two-hour run

**Status:** Open · **Type:** Slice · **Journey:** J26 · **Effort:** 1 day

## Goal

Browser tests show that every screen opens offline after the first load, and that a two-hour run keeps true time and
distance and stores less than 1 MB of points.

## Dependencies

- [024 — Work offline and offer updates](024-offline-and-updates.md)

## Requirements

- [L2-040](../specs/L2.md#l2-040-recording-a-run-to-race-later) AC3
- [L2-096](../specs/L2.md#l2-096-offline-after-the-first-load) for the screens, and [L2-093](../specs/L2.md#l2-093-a-two-hour-run) in part

## Design

- The detailed designs under [detailed-designs](../detailed-designs/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- N/A — no screen changes: steps 3, 4, 5 and 8
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written; all required checks green
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Both tests passed on their first run: they prove behaviour that was already built.
- The two hours run on a manual clock, so memory, frame rate and the screen staying lit are not measured.
