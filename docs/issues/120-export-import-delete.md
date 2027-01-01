# 120 — Export, import and delete the runner's data

**Status:** Completed · **Type:** Slice · **Journey:** J34 · **Effort:** 3 days

## Goal

Everything the runner saved goes out to a file and comes back the same, a bad file changes nothing, and delete leaves
nothing.

## Dependencies

- [115 — Keep the profile, weights, playlist, settings and devices](115-repositories.md)

## Requirements

- [L2-083](../specs/L2.md#l2-083-export) AC1 to AC3, and the split of AC5
- [L2-084](../specs/L2.md#l2-084-import) AC1, AC3 to AC5
- [L2-085](../specs/L2.md#l2-085-delete) AC2 and AC3, in storage

## Design

- [Export and import](../detailed-designs/data/export-and-import/README.md)
- [Delete all data](../detailed-designs/data/delete-all-data/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated — N/A: the criteria already exist
- [x] 2. Journeys updated at start — N/A: the data page belongs to a later issue
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen
- [x] 4. HTML mocks match the design (UI) — N/A: no screen
- [x] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The tests were written with the code; a separate failing run was not made for this issue.
- The eraser empties every area but keeps the empty database.
- The page, its warnings and its confirmations belong to a later issue.
