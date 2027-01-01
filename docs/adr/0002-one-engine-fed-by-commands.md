# 0002 — One engine, fed by commands that carry their time

**Status:** Accepted · **Date:** 2027-01-01 · **Issue:** [002](../issues/002-first-running-slice.md)

## Context

Browsers slow timers in hidden tabs, and tests must run half an hour in a moment. Time, distance, calories and places must come
out the same ([L2-011](../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed),
[L2-094](../specs/L2.md#l2-094-accurate-time)).

## Decision

`RunEngine` in `domain` is the one owner of a run. It holds no timer. Each command carries the time of a clock that never goes back,
and the engine moves to that time first.

- Distance is the exact sum of each hand-set speed held for its own time. The tick rate does not matter.
- The finish is worked out inside a tick, so its time is exact.
- A command that the state does not accept answers `false` and changes nothing. None throws.
- Screens and the course read snapshots. They never change a run.

## Consequences

- A late or missing tick costs only freshness on the screen.
- Unit tests need no clock, and browser tests move the clock in one step.
- Whoever calls the engine must pass times from one clock only.
