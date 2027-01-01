# 110 — Drive the FitPro band over Web Bluetooth

**Status:** Completed · **Type:** Slice · **Journey:** J09 · **Effort:** 2 days

## Goal

The real band behind the band interface: it connects, streams, asks again after silence, reconnects and disconnects.

## Dependencies

- [104 — Read and build FitPro frames, and gate every write](104-fitpro-frames-and-write-gate.md)

## Requirements

- [L2-017](../specs/L2.md#l2-017-only-known-commands-reach-the-band) AC1 and AC2 — every write passes the gate, and a check
  forbids firmware-update services
- [L2-008](../specs/L2.md#l2-008-dropped-connections) AC2 and AC3 — retry waits and recovery
- [L2-020](../specs/L2.md#l2-020-fitpro-band-driver) AC1, AC3 and AC7 — service, heart rate on and off, asking again

## Design

- [Read the FitPro band](../detailed-designs/band/read-the-fitpro-band/README.md)
- [Recover a dropped band](../detailed-designs/band/recover-a-dropped-band/README.md)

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

- The driver is not wired into a screen yet, and none of it is verified on the real band.
- The band screen passes `inARun` so that retries last as long as a run.
