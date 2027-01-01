# 0005 — No treadmill interface

**Status:** Accepted · **Date:** 2027-01-01 · **Issue:** [002](../issues/002-first-running-slice.md)

## Context

The owner's Echelon Stride enforces security that prevents connectivity. The [brief](../project-brief.md) rules out a treadmill
driver, a mock treadmill and belt controls. Speed has to come from the runner
([L2-010](../specs/L2.md#l2-010-setting-the-console-speed-by-hand)).

## Decision

There is no treadmill interface in `api`, not even an unused one, and no simulated treadmill. `RunEngine.setSpeed` is the only way
in for speed. The large controls on the run screen and the arrow keys call it, with the value the runner reads from the console.

- Buttons say "Pause run" and "End run". No label or message suggests that the app moves or stops the belt.
- The screens that start a run or change the speed say that the safety key and the console always win.
- The band is the only device interface. Its simulated implementation marks every value, so a screen cannot pass one off as measured.

## Consequences

- Distance is only as true as the speed the runner enters. Correcting it to the console is a later slice.
- Tests need no fake machine: they press the same buttons as the runner.
- Support for a treadmill would be a new decision that replaces this one.
