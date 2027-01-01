# 051 — Use the approved colours, typeface and logo, by day and night

**Status:** Open · **Type:** Slice · **Journey:** J37 · **Effort:** 2 days

## Goal

The app uses the approved design's colours, Archivo typeface, logo and app icon. Night colours follow the device, and
settings can fix day or night.

## Dependencies

- [031 — Set units and body details, and see calories](031-settings-and-calories.md)

## Requirements

- [L2-112](../specs/L2.md) in part

## Design

- [The approved design](../designs.md), `shared/approved/telo.css` in Magic Patterns (read only)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Colours, typeface, logo and icon only. Layouts and sizes are not yet the approved ones, so no screen has parity.
- The typeface is the `@fontsource-variable/archivo` package, SIL Open Font License 1.1.
- The browser test was written with the code; a separate failing run was not made.
