# 104 — Read and build FitPro frames, and gate every write

**Status:** Completed · **Type:** Slice · **Journey:** J09 · **Effort:** 1 day

## Goal

The pure code that builds FitPro commands, reads the band's frames and refuses every write that is not a documented one.

## Dependencies

- None

## Requirements

- [L2-017](../specs/L2.md#l2-017-only-known-commands-reach-the-band) AC1 — the command gate
- [L2-020](../specs/L2.md#l2-020-fitpro-band-driver) AC2, AC4, AC5, AC6 and AC8 — frame layout, sample frames, malformed frames and the checklist

## Design

- [Read the FitPro band](../detailed-designs/band/read-the-fitpro-band/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: J09 has no screen yet
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The acknowledgement and start-up frames follow the Gadgetbridge sources, restated and not copied. The band's time and
  language are never set, because their packing is not known and they would change the band's own settings.
- The connect and stream steps of L2-020 belong to the driver, in a later issue.
