# 033 — Save a diagnostic recording from the band page

**Status:** Open · **Type:** Slice · **Journey:** J51 · **Effort:** 1 day

## Goal

The owner turns recording on, connects the band, notes what the band shows, and saves a text file of every frame.

## Dependencies

- [018 — Record band frames for diagnosis](018-diagnostic-recording.md)
- [032 — Connect a real band or monitor from the band page](032-connect-a-real-band.md)

## Requirements

- [L2-009](../specs/L2.md#l2-009-diagnostic-recording)

## Design

- [Record diagnostics](../detailed-designs/band/record-diagnostics/README.md)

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

- The recording is held in memory, so closing the page loses it. A standard monitor's frames are not recorded.
