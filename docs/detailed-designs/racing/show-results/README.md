# Show results

## Overview

Results close a run. They say how it went, honestly and kindly, and lead to the next one. "Race this run"
is the main action, because racing oneself is the heart of the product.

Local terms:

- **split** — time of each kilometre or mile
- **best effort** — fastest continuous stretch of a distance in any stored run

## Description

### Building blocks

- **`ResultsPage`** (`run`, route `/results/:runId`) — the same page serves a run just ended and a run
  opened from history.
- **`ResultsStore`** (`run`) — loads a run and its points, applies a correction, and builds the view.
- **`resultsView()`** (`domain`) — pure function that returns headline, metrics, field, splits, best
  efforts and the data sentence.
- **`FieldTable`** (`components`) — place, name, kind, time, gap, and "projected" where it applies.
- **`SplitsTable`** and **`RunChart`** (`components`) — splits, and speed and heart rate over the run.
- **`BestEffortNote`** (`components`) — names a new best, the one before it and the difference.

### Content

| Run | Headline | Place |
| --- | --- | --- |
| Finished race | "2nd of 8 in 27:34.6" | Shown |
| Race not finished | "You ran 2.00 km of 5 km. Good work getting out." | None |
| Free run | "3.40 km in 21:10" | None |

The data sentence shows only when something changed during the run, for example "The band was lost for 2
minutes, so calories used speed and weight for that part."

### Interfaces and data

`resultsView(run, points, earlierRuns, units)` reads stored data only. The page can therefore be opened
again a year later and show the same. A run that could not be stored is held by `RunSession` and passed to
the same function (L2-086).

### Failure handling

- An unknown run ID shows "This run is not on this device" with links to History and Home.
- Damaged points hide the chart and splits, and say so. The summary still shows.
- A failed best-effort search leaves the note out and is logged.

### Security and privacy

The address holds a random run ID and no value of the run.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-048`](../../../specs/L2.md#l2-048-results) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Results.**<br>**AC1.** Given a finished race, when results show, then they give the place, finish time, average pace, the full field with times and gaps, splits, calories, average and highest heart rate if known, and every metric's source.<br>**AC2.** Given a new best effort, when results show, then it is named, with the previous best and the difference.<br>**AC3.** Given results, when they show, then "Race this run" is the main action, and the runner is also able to run again, see progress, or go Home, each in one press.<br>**AC4.** Given a run that lost the band or used several sources, when results show, then they say so in one sentence.<br>**AC5.** Given a race that was not finished, when results show, then they say how far the runner went, kindly, with no place. |

## Diagrams

### Containers

Results are built from stored data alone. No other system takes part, so this view also serves as
the system context.

![C4 container view for show results](diagrams/c4-container.png)

### Components

One pure function builds the view for every kind of run.

![C4 component view for show results](diagrams/c4-component.png)

### Class structure

`ResultsView` is plain data, so its wording can be unit tested and shown anywhere.

![Class diagram for show results](diagrams/class-structure.png)

### Behaviour — results open and lead on

The view is built from stored data, then one press starts the next race (L2-048).

![Sequence diagram: results open and lead on](diagrams/sequence-open.png)
