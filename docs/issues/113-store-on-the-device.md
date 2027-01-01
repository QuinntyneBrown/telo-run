# 113 — Keep data in the browser, and cope when it cannot

**Status:** Completed · **Type:** Slice · **Journey:** J35 · **Effort:** 2 days

## Goal

One interface for what is kept on the device, backed by IndexedDB, with a store for the session when the database is
blocked or was written by a newer version.

## Dependencies

- None

## Requirements

- [L2-082](../specs/L2.md#l2-082-stored-on-the-device) AC1, AC4 and AC5 — on this device, newer data left alone, and
  private browsing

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

- `transact` returns a `SaveResult` instead of nothing, so a full disk is a value.
- Asking the browser to keep the data, migrations, validators and the repositories belong to later issues. There is
  only version 1, so no migration exists yet.
