# 115 — Keep the profile, weights, playlist, settings and devices

**Status:** Completed · **Type:** Slice · **Journey:** J16 · **Effort:** 2 days

## Goal

The only callers of the local store. Each checks what it reads and sets a damaged record aside without losing the rest.

## Dependencies

- [113 — Keep data in the browser, and cope when it cannot](113-store-on-the-device.md)

## Requirements

- [L2-090](../specs/L2.md#l2-090-untrusted-input) AC3 and AC4 — clean names and set-aside records
- [L2-069](../specs/L2.md#l2-069-managing-the-playlist) AC1 and AC6 — the two first entries, and an emptied list
- [L2-007](../specs/L2.md#l2-007-remembered-devices) AC3 — forgetting a device

## Design

- [Store on the device](../detailed-designs/data/store-on-the-device/README.md)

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

- Run and draft repositories wait for the run format of the race screen.
