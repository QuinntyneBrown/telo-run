# 124 — Work offline, and offer updates

**Status:** Open · **Type:** Slice · **Journey:** J40 · **Effort:** 2 days

## Goal

After the first load the app opens and races with no network, and a new version is offered with one action.

## Dependencies

- [123 — Say what is stored and who controls the treadmill](123-privacy-and-help.md)

## Requirements

- [L2-096](../specs/L2.md#l2-096-offline-after-the-first-load) AC1 for the app itself, and AC5
- [L2-097](../specs/L2.md#l2-097-app-updates) AC1 and AC3

## Design

- The detailed designs under [platform](../detailed-designs/platform/) and the architecture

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

- The course files and "Ready offline" in settings (L2-096 AC2 and AC3) wait for the course and the settings screen.
- The update offer is hidden during a run with the footer. The browser test of a real second version is not written.
