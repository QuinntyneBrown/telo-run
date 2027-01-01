# 0006: The runner's steps move them

**Status:** Accepted on 1 January 2027, by the owner. It replaces the speed entered by hand.

## Context

The app was to take the speed the runner sets to match the treadmill's console. The owner ruled out every treadmill
setting, and wants a race in which going slow costs places and going fast wins them. The band measures no speed. While
the owner walked, it sent a running step count every few seconds (group `15`, command `0C`), and a distance that was only
those steps times a fixed 0.8 m.

## Decision

Distance is steps × stride. `StepTracker` turns the count into a pace over about 20 seconds, and the run session moves the
engine at that pace. What the steps made and the run has not yet covered is caught up over 30 seconds. The runner sets a
walking and a running stride, because one stride makes either walking too far or running too short.

## Consequences

- Pace and distance are estimates and are labelled so. They are as good as the stride.
- A change of pace shows after 10 to 20 seconds, and standing still after 12.
- An arm that does not swing, such as a hand on a rail, is not counted.
- A race needs a band that counts steps. A heart rate strap alone is not enough.
