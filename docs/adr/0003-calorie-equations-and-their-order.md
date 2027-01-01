# 0003 — Calorie equations and their order

**Status:** Accepted · **Date:** 2027-01-01 · **Issue:** [002](../issues/002-first-running-slice.md)

## Context

No device here measures energy. The brief asks for published equations and an honest estimate.

## Decision

- With a real heart rate of at least 90 bpm, and weight, birth year and sex known, use Keytel and others (2005).
- Otherwise use the ACSM walking and running equations, with a straight-line blend between 6 and 8 km/h.
- Without a weight, show no number. Never assume a weight.
- A simulated heart rate never counts.

[calories.md](../calories.md) holds the equations, limits and worked examples.

## Consequences

- The total of one run can come from both equations. It never falls when they change.
- A new runner sees "—" until they give a weight, which the app asks for after the first run.
