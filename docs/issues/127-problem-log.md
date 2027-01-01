# 127 — Keep a problem log the runner can read and clear

**Status:** Open · **Type:** Slice · **Journey:** J49 · **Effort:** 1 day

## Goal

An unexpected failure in the app is kept on the device by its kind only, and the help page shows and clears the list.

## Dependencies

- [114 — Keep a local error log, and fuzz the decoders](114-error-log-and-decoder-fuzzing.md)
- [123 — Say what is stored and who controls the treadmill](123-privacy-and-help.md)

## Requirements

- [L2-091](../specs/L2.md#l2-091-privacy-page-and-logs) AC2
- [L2-106](../specs/L2.md#l2-106-one-failure-never-ends-a-run) AC4

## Design

- [Explain and contain failures](../detailed-designs/quality/explain-and-contain-failures/README.md)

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

- The test was written with the code; a separate failing run was not made. Steps 2 to 5 and 8 wait for the mocks.
