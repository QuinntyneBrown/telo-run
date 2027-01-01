# 058 — Send the browser protection headers

**Status:** Open · **Type:** Slice · **Journey:** J54 · **Effort:** 1 day

## Goal

One file lists the security headers. The local server sends them, so every browser test runs under the content security
policy, and the deployment guide quotes them.

## Dependencies

- [026 — Play music during a run](026-play-music.md)

## Requirements

- [L2-089](../specs/L2.md#l2-089-browser-protections)

## Design

- [Protect the browser](../detailed-designs/security/protect-the-browser/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. N/A — the journey's share does not change
- [x] 3. N/A — no UI change
- [x] 4. N/A — no UI change
- [x] 5. N/A — no UI change
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [x] 8. N/A — no UI change
- [x] 9. Requirement statuses and this issue updated — pushed to `main`: N/A, the owner keeps this work local

## Notes

- The tests were written with the code; a separate failing run was not made.
- The browser tests block objects and framing only through the policy text. No real host or HTTPS was tried, and the
  stand-in player loads no real YouTube frame, so the policy is not proven against YouTube itself.
- Not built from the design: a violation is not written to the problem log.
