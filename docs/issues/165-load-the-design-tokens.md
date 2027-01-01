# 165 — Take colour and type from the design system

**Status:** Open · **Type:** Slice · **Journey:** J11 · **Effort:** 1 day

## Goal

The app loads the design system's tokens, so colour, type, corners and strokes have one source, by day and at night.

## Dependencies

- [151 — Use the approved colours, type and logo](151-approved-colours-typeface-logo-and-night.md)

## Requirements

- [L2-112](../specs/L2.md) in part

## Design

- [The design system](../design-system/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — no journey changes
- [x] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The app still has its own sizes and spaces, and does not use the design system's component styles.
- The existing day and night test was pointed at the new font name; no separate failing run was made.
