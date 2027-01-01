# 005 — Make the run screen right on a narrow phone

**Status:** Open · **Type:** Slice · **Journey:** J23 · **Effort:** 1 day

## Goal

On a phone 360 CSS pixels wide, every figure of a run stands apart from the next, and every speed button is whole.

## Dependencies

- [004 — Show every screen and state as an HTML mock](004-html-mocks.md)

## Requirements

- [L2-098](../specs/L2.md#l2-098-layout-at-every-width) AC1 — nothing is cut off or overlaps, from 320 pixels up
- [L2-099](../specs/L2.md#l2-099-readable-and-usable-at-running-pace) — figures read at running pace
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) AC6 — the design is corrected first, then the mocks and the app

## Design

- [Fit every screen](../detailed-designs/quality/fit-every-screen/README.md)
- The faults are in the [approved design](../designs.md) and, faithfully, in the [mocks](../mocks/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

- **Distance, time and pace run together** and read as one number, mostly with a panel open.
- **"+0.5" ends up to 10 pixels past the edge** in 128 of the 151 states of Run.
- Both break L2-098, so this corrects the design to its requirements. It is not a new look. Check 320 pixels too, and
  change nothing at wider sizes.
- Do it before, or together with, the issue that matches the run screen to its mocks.
