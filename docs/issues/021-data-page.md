# 021 — Export, import and delete from a page

**Status:** Open · **Type:** Slice · **Journey:** J34 · **Effort:** 2 days

## Goal

At `/settings/data` the runner takes their data out, brings it back after seeing what a file holds, and deletes it all.

## Dependencies

- [020 — Export, import and delete the runner's data](020-export-import-delete.md)

## Requirements

- [L2-083](../specs/L2.md#l2-083-export) AC1 and AC4
- [L2-084](../specs/L2.md#l2-084-import) AC2 to AC4
- [L2-085](../specs/L2.md#l2-085-delete) AC1 and AC2

## Design

- [Export and import](../detailed-designs/data/export-and-import/README.md)
- [Delete all data](../detailed-designs/data/delete-all-data/README.md)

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

- The page uses the same plain layout as the other screens. Steps 2 to 5 and 8 wait for the mocks and the design
  system, which are being written elsewhere. J34 is not complete until they are done.
