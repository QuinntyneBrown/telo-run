# 178 — Race on your own steps

**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day

## Goal

The runner's own steps move them in a real race, from the start to the finish. A slow runner is left behind. A fast one catches and passes others. No screen has a treadmill setting, and the stride can be set.

## Dependencies

- None

## Requirements

- [L2-115](../specs/L2.md#l2-115-the-runners-own-steps-move-them)

## Design

- [The approved design](../designs.md)

## Definition of done

See [the definition of done](../definition-of-done.md).

- [x] 1. L1/L2 requirements added or updated
- [x] 2. The affected journeys are updated
- [ ] 3. Magic Patterns design confirmed (UI)
- [x] 4. HTML mocks match the design (UI), but for the treadmill settings that the owner ruled out after it was approved
- [x] 5. Design system updated (UI)
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [x] 9. This issue updated — pushed to `main`: `ba342f3`

## Notes

The owner asked for this on 1 January 2027, and ruled out every treadmill setting. Speed entry, incline and the console's distance were removed. [ADR 0006](../adr/0006-steps-move-the-runner.md) holds the decision. A whole race on the real band is a hardware check, not verified.

On 1 January 2027 a script ran the published app with the owner's band. The first try gave up after 15 seconds, because
the band can be found only part of the time, so the first connection now keeps trying for 45 seconds. After that the app
connected, received step counts, started a race and left a runner who stood still on the line in last place. Nobody
walked during this check, so moving, passing and finishing on real steps are still to be seen.

**Design, mocks and design system.** The mocks and the design system no longer show a treadmill setting: 7 states withdrawn and
4 added, listed in `owner_change` in the [manifest](../mocks/manifest.json). `test:mocks` passes 385 of 385 and
`test:design-system` 390 of 390, with a longer time limit and fewer workers, because this computer is slow at the largest scans.
Steps 3 and 8 stay open. The approved design is in Magic Patterns, which the owner keeps read only, so it still shows the speed
keys. The app's screens do not yet match the mocks pixel by pixel, as in the other open parity work.

**Real steps.** The band messages recorded while the owner walked were replayed through the app's own driver and a whole race, on
the developer's computer only. The runner moved by steps × stride, fell behind the field, stood on the spot while the steps
stopped, and finished. With the same messages played faster, the runner caught and passed others. This is a replay, not a live
race: the live one stays unverified in the [hardware checks](../hardware-checks.md).
