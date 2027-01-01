# 004 — Show every screen and state as an HTML mock

**Status:** Open · **Type:** Slice · **Journey:** n/a · **Effort:** 2 days

## Goal

Anyone can open every page, dialog and notification of the approved design in a browser, in every state, by day and at
night, without an account. Tests keep the mocks complete, usable with a keyboard and equal to the design.

## Dependencies

- None

## Requirements

The mocks show these requirements. The app still has to meet them, so their status does not change.

- [L2-098](../specs/L2.md#l2-098-layout-at-every-width) — no sideways scrolling
- [L2-100](../specs/L2.md#l2-100-touch-and-keyboard) — keyboard
- [L2-101](../specs/L2.md#l2-101-wcag-22-aa) — WCAG 2.2 AA
- [L2-103](../specs/L2.md#l2-103-focus-and-screen-readers) — focus, dialogs and announcements
- [L2-104](../specs/L2.md#l2-104-reduced-motion) — reduced motion
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) — AC1 for the design and the mocks, and AC2

## Design

- [The approved design](../designs.md)
- [The mocks, their assumptions and checks](../mocks/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated — N/A: none changes
- [x] 2. Journeys updated at start — N/A: no journey of the app changes
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI) — its own step, built from these mocks
- [x] 6. Detailed design written — N/A: the mocks' README describes them
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

- Acceptance tests are in `tools/mocks/tests/`, with page objects in `tools/mocks/pages/`. Run them with `npm run test:mocks`.
- Design and mock: 407 states × 3 sizes × 2 themes = 2,442 comparisons. 2,184 have zero differing pixels, 258 differ by
  rounding only (at most 4 of 255 levels), and none differs otherwise.
- Step 8 stays open for the app, and for AC1's rule that two captures of one page are identical: Chromium 161 sometimes rounds
  the shade of an edge. The [README](../mocks/README.md#the-pinned-reference) has the evidence.

Without the mocks, 18 of the 22 tests that remain fail, and the other 4 have nothing to check. On the first mocks:

| Criterion | Test | First run | Now |
| --- | --- | --- | --- |
| Every state of the design has one mock, and every requirement exists (L2-114 AC2) | `coverage.spec.mjs` | Failed: a reason for a missing state said too little | Passes |
| No sideways scrolling, sound structure, no request elsewhere (L2-098) | `every-mock.spec.mjs` | Failed: three Weight pages pointed to a list that was not there | Passes |
| Tab reaches everything in order, with a visible ring (L2-100, L2-103) | `keyboard.spec.mjs` | Passed for the pages | Passes |
| Dialogs hold the focus, Escape closes them, and the focus returns (L2-103) | `dialogs.spec.mjs` | Failed: closing a dialog led to another state than the one it was opened from | Passes |
| Messages are announced and never take the focus (L2-103, L2-105) | `notifications.spec.mjs` | Passed | Passes |
| The camera stays behind you with reduced motion (L2-104) | `navigation.spec.mjs` | Passed | Passes |
| No WCAG 2.2 A or AA violation in any state (L2-101) | `accessibility.spec.mjs` | Passed | Passes |
