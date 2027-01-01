# 114 — Keep a local error log, and fuzz the decoders

**Status:** Completed · **Type:** Slice · **Journey:** J49 · **Effort:** 1 day

## Goal

The last 200 failures are kept on the device with no personal value, and the Bluetooth decoders are shown to survive
random bytes.

## Dependencies

- [113 — Keep data in the browser, and cope when it cannot](113-store-on-the-device.md)

## Requirements

- [L2-090](../specs/L2.md#l2-090-untrusted-input) AC2 — 10,000 random frames
- [L2-091](../specs/L2.md#l2-091-privacy-page-and-logs) AC2 — logs on the device, without personal values
- [L2-106](../specs/L2.md#l2-106-one-failure-never-ends-a-run) AC4 — the newest 200 errors, readable and clearable

## Design

- [Explain and contain failures](../detailed-designs/quality/explain-and-contain-failures/README.md)
- [Keep data private](../detailed-designs/security/keep-data-private/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: the help screen belongs to a later issue
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Nothing writes to the log yet. The app's error handler and the log page belong to a later issue.
