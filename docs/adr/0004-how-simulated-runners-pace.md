# 0004 — How simulated runners pace

**Status:** Accepted · **Date:** 2027-01-01 · **Issue:** [002](../issues/002-first-running-slice.md)

## Context

The runner should believe the field, and a place won should be real
([L2-038](../specs/L2.md#l2-038-believable-pacing)). The owner decided that a race has a moving start.

## Decision

- Before the start, a seed decides each runner's name, look, style and speed for every second. Nothing about the runner is an
  argument, so the field cannot adapt.
- Each plan is scaled so that it reaches the distance exactly at its target time.
- A plan starts at race speed, not from standing, because everyone already runs when they cross the line.
- A plan that changes speed too fast, or strays too far from its average, is drawn again up to 20 times. Then the even style is
  used.

## Consequences

- The same seed gives the same race, so a stored race needs only its seed.
- Tension must come from well-matched levels and from how the race is shown.
- A target outside what a person can run would still be run exactly. The levels keep targets believable.
