# 177 — Match the owner's Brookstone band

**Status:** Open · **Type:** Slice · **Journey:** J09 · **Effort:** 1 day

## Goal

The app finds the owner's band, reads its heart rate and keeps reading across its frequent hang-ups.

## Dependencies

- None

## Requirements

- [L2-020](../specs/L2.md#l2-020-fitpro-band-driver)

## Design

- [The approved design](../designs.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. The affected journeys are updated
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The bytes come from the owner's own pulseband project and one reading from the band on this computer. Afterwards, on 2027-01-01, the app at https://run.local connected to the band in Chrome, driven by a script that picked the device, and showed five heart rates in about 100 seconds at 100 % battery. The owner has not yet confirmed it, so the hardware checks stay unverified.
- Steps and calories from this band are not yet read.
- The new tests failed first for the missing behaviour.
