# 128 — Fit every width and pass an accessibility scan

**Status:** Open · **Type:** Slice · **Journey:** J55 · **Effort:** 1 day

## Goal

Browser tests that hold every screen, the run and its finish included, to the required widths and to an automated
WCAG 2.2 AA scan.

## Dependencies

- [126 — Play the playlist from YouTube](126-play-music.md)

## Requirements

- [L2-098](../specs/L2.md#l2-098-layout-at-every-width) AC1, sideways scrolling and controls off the page
- [L2-101](../specs/L2.md#l2-101-wcag-22-aa) — what an automated scan can find

## Design

- The detailed designs under [quality](../detailed-designs/quality/)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [x] 3. Magic Patterns design confirmed (UI) — N/A: no screen changed
- [x] 4. HTML mocks match the design (UI) — N/A: no screen changed
- [x] 5. Design system updated (UI) — N/A: no component changed
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. Design, mock and app have zero differing pixels — N/A: no screen changed
- [x] 9. Requirement statuses, journeys and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Both tests passed on their first run: they record behaviour that was already there.
- Overlap and clipping inside a box are not measured. A scan does not replace a check by a person.
