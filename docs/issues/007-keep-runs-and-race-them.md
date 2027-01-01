# 007 — Keep finished runs and race one again

**Status:** Open · **Type:** Slice · **Journey:** J08 · **Effort:** 3 days

## Goal

A finished run stays on the device, also after a reload. One press at the finish starts the countdown of a race against
that run, replayed as a ghost at the pace it was really run.

## Dependencies

- None. It uses the engine and screens of [002 — Start a race from Home and finish it](002-first-running-slice.md), which
  stays open for other reasons.

## Requirements

Only the criteria listed here belong to this issue.

- [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost) AC4 — from the result to a race against it, in one press
- [L2-040](../specs/L2.md#l2-040-recording-a-run-to-race-later) — one point for each second of a run
- [L2-041](../specs/L2.md#l2-041-choosing-ghosts) AC5 — from the results, without race setup
- [L2-042](../specs/L2.md#l2-042-replaying-the-recorded-pace) AC1 to AC4 and AC6 — the recorded pace, and a damaged recording
- [L2-043](../specs/L2.md#l2-043-position-and-gaps) AC1 — a ghost counts in the places
- [L2-047](../specs/L2.md#l2-047-race-finish) AC2 — Race this run is the main action of the finish
- [L2-082](../specs/L2.md#l2-082-stored-on-the-device) AC1 for runs, AC2, AC4 and AC5 — kept only on the device
- [L2-086](../specs/L2.md#l2-086-when-storage-is-full) AC1 — a finished run that does not fit is not lost
- [L2-002](../specs/L2.md#l2-002-home-and-repeat-runs) AC2 — the last run can be raced from Home

## Design

- [Store on the device](../detailed-designs/data/store-on-the-device/README.md)
- [Race a ghost](../detailed-designs/racing/race-a-ghost/README.md)
- [Build the race moments](../detailed-designs/racing/build-the-race-moments/README.md)
- The approved screens: mocks of [the countdown with a past run](../mocks/pages/countdown/countdown-ghost.html),
  [the race](../mocks/pages/run/ghost.html) and [the finish](../mocks/pages/finish/finish-ghost.html)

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

- The owner: "Racing a past run goes straight to the countdown."
- Race setup with its list of ghosts, and the history, belong to later issues.
