# 007 — Decide what counts as a live heart rate, and the band rules

**Status:** Completed · **Type:** Slice · **Journey:** J20 · **Effort:** 1 day

## Goal

The pure rules behind the band: standard heart rate frames, retry waits, browser
support, untrusted device names and the low battery message.

## Dependencies

- None

## Requirements

- [L2-005](../specs/L2.md#l2-005-browser-support-explained) — the classification behind the messages
- [L2-008](../specs/L2.md#l2-008-dropped-connections) AC2 — retry waits
- [L2-018](../specs/L2.md#l2-018-standard-heart-rate-monitors) AC2 and AC3 — frames and skin contact
- The range and the 30-second staleness of L2-022 are in upstream's `current-heart-rate.ts` (issue 002). A standard
  monitor's 10 seconds and its preference over the band (AC2, AC4) remain open.
- [L2-023](../specs/L2.md#l2-023-band-battery) AC2 — one low battery message a session

## Design

- [Read heart rate](../detailed-designs/band/read-heart-rate/README.md)
- [Recover a dropped band](../detailed-designs/band/recover-a-dropped-band/README.md)
- [Connect a band](../detailed-designs/band/connect-a-band/README.md)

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

- The drivers that use these rules, and the screens, belong to later issues.
