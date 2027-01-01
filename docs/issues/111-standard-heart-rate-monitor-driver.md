# 111 — Drive a standard heart rate monitor

**Status:** Completed · **Type:** Slice · **Journey:** J42 · **Effort:** 1 day

## Goal

A chest strap or similar connects through the standard Heart Rate Service, streams, reconnects and reports lost skin
contact. Reconnecting is shared with the FitPro band.

## Dependencies

- [107 — Decide what counts as a live heart rate, and the band rules](107-heart-rate-and-band-rules.md)
- [110 — Drive the FitPro band over Web Bluetooth](110-fitpro-band-driver.md)

## Requirements

- [L2-018](../specs/L2.md#l2-018-standard-heart-rate-monitors) AC1 to AC4 — subscription, frames, skin contact and battery
- [L2-017](../specs/L2.md#l2-017-only-known-commands-reach-the-band) AC3 — the driver writes nothing

## Design

- [Read heart rate](../detailed-designs/band/read-heart-rate/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: the band screen belongs to a later issue
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- A monitor's 10-second staleness and its preference over the band (L2-022) remain open.
