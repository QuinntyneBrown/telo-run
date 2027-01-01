# 132 — Connect a real band or monitor from the band page

**Status:** Open · **Type:** Slice · **Journey:** J09 · **Effort:** 2 days

## Goal

The band page connects the FitPro band or a standard heart rate monitor from the runner's press, says why when it
cannot, and shows the heart rate with the device's name.

## Dependencies

- [110 — Drive the FitPro band over Web Bluetooth](110-fitpro-band-driver.md)
- [111 — Drive a standard heart rate monitor](111-standard-heart-rate-monitor-driver.md)

## Requirements

- [L2-005](../specs/L2.md#l2-005-browser-support-explained) AC1 to AC5
- [L2-006](../specs/L2.md#l2-006-finding-and-connecting-a-device) AC1 to AC5 and AC7
- [L2-021](../specs/L2.md#l2-021-help-connecting-the-band) AC1

## Design

- The detailed designs under [band](../detailed-designs/band/)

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

- Tested with a stand-in for Web Bluetooth only. Nothing is verified on the real band or a real monitor.
- The browser tests were written with the code; a separate failing run was not made.
- The 60-second advice when a band stays silent (L2-021 AC2) and remembered devices are not built.
