# 118 — Record band frames for diagnosis

**Status:** Completed · **Type:** Slice · **Journey:** J51 · **Effort:** 1 day

## Goal

While the owner turns it on, every byte sent to and from the band is kept with its time, so that uncertain bytes can be
settled from a real recording.

## Dependencies

- [110 — Drive the FitPro band over Web Bluetooth](110-fitpro-band-driver.md)

## Requirements

- [L2-009](../specs/L2.md#l2-009-diagnostic-recording) AC1 to AC4 and the file text of AC5

## Design

- [Record diagnostics](../detailed-designs/band/record-diagnostics/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start — N/A: the band screen belongs to a later issue
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The frames stay in memory. Keeping them in the `diagnostics` store and saving the file belong to the band screen.
