# 176 — Install the app on this computer at https://run.local

**Status:** Open · **Type:** Slice · **Journey:** J58 · **Effort:** 1 day

## Goal

One script deploys the production build to this computer at https://run.local.

## Dependencies

- None

## Requirements

- [L2-089](../specs/L2.md) in part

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
- [x] 7. N/A — no automated test for an install on this computer; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- Checked by hand: the installed address answers 200 with the security headers and a trusted certificate.
- No automated test drives the install script.
