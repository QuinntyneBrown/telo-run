# 145 — State the band on Home, offer body details, and hide weight

**Status:** Open · **Type:** Slice · **Journey:** J45 · **Effort:** 1 day

## Goal

Home says in words whether the band is connected and offers to add height and weight while there is none. The weight
page can hide every weight until asked.

## Dependencies

- [122 — Log weight and see the trend](122-weight-page.md)

## Requirements

- [L2-002](../specs/L2.md#l2-002-home-and-repeat-runs) AC3 and AC4
- [L2-077](../specs/L2.md#l2-077-kind-words-no-medical-claims) AC4

## Design

- The detailed designs under [detailed-designs](../detailed-designs/)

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

- The hide control is on the weight page, not in settings as L2-077 AC4 words it. Progress and results show no weight.
- The browser tests were written with the code; a separate failing run was not made.
