# Track hardware checks

## Overview

Some facts can only be confirmed by the owner, with the real band, a real tablet or other people. They are kept in one
list, each marked "not verified" until the owner reports a dated result. None of them stops the build, and none is ever
reported as done without that report.

Local terms:

- **hardware check** — step that needs the real band, a monitor, a tablet or people
- **interpretation** — chosen meaning of a byte or behaviour that is not documented
- **capture** — diagnostic recording made with the real band

## Description

### Building blocks

- **`docs/hardware-checks.md`** — the list. It has two parts: checks, and interpretations.
- **`FITPRO_FACTS`** (`domain`) — the one place in the code for each interpretation, with the same identifier as its row.
- **`hardware-checks.check.mjs`** — compares the list with `L2.md`, with `FITPRO_FACTS`, and with what `README.md` and the app
  claim.
- **`scrubCapture()`** (`frontend/tools/captures/`) — removes names, identifiers, dates and body readings from a capture before a
  frame becomes a test case.
- **`projects/domain/src/fitpro/captures/`** — frames from real bands, each with the value the band showed.

### A check

| Field | Example |
| --- | --- |
| ID and requirement | HC-05, L2-006 |
| Steps | 1. Clip on the safety key. 2. Control the treadmill from its console. 3. … |
| Expected | "The band connects within 15 seconds" |
| State | `not verified`, or `confirmed 2027-01-12`, or `failed 2027-01-12` with a note |

Checks are needed at least for L2-006, L2-008, L2-009, L2-018, L2-020, L2-021, L2-067, L2-095 and L2-099, the requirements
marked for hardware. Any check done while running begins with the safety key and the console.

### From a capture to a correction

1. The owner records frames and notes what the band showed.
2. `scrubCapture()` removes what identifies a person.
3. The frame becomes a failing unit test.
4. The interpretation changes in `FITPRO_FACTS`, and the test passes.
5. The row in the list gets the new meaning and its date.

### Interfaces and data

```ts
interface Interpretation { id: string; meaning: string; source: string; status: 'documented' | 'interpreted' | 'confirmed'; }
```

### Failure handling

- A requirement marked for hardware without a check fails the build check.
- A `confirmed` state without a date fails too.
- A failed check opens an issue. The feature stays in the app, described as not verified on hardware.

### Security and privacy

Captures are never committed as they were recorded. Only the scrubbed frame is.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-110`](../../../specs/L2.md#l2-110-the-hardware-checklist) | [`L1-028`](../../../specs/L1.md#l1-028-hardware-checks) | **The hardware checklist.**<br>**AC1.** Given `docs/hardware-checks.md`, when it is read, then it lists every check that needs the real band, a real heart rate monitor, a real tablet or people, each with steps, the expected result, its L2, and the state "not verified" until the owner reports a result with a date.<br>**AC2.** Given a criterion marked for hardware in this document, when the checklist is searched, then the criterion's L2 is there.<br>**AC3.** Given a check done while running, when it is listed, then it says to control the treadmill from its console with the safety key clipped on.<br>**AC4.** Given a check that no owner has confirmed, when the app, `README.md` or a report describes the feature, then it is called not verified on hardware. |
| [`L2-111`](../../../specs/L2.md#l2-111-never-wait-for-hardware) | [`L1-028`](../../../specs/L1.md#l1-028-hardware-checks) | **Never wait for hardware.**<br>**AC1.** Given an issue whose real-device check is open, when its other steps are complete, then it can be completed, and the check stays on the list as not verified.<br>**AC2.** Given an uncertain byte or behaviour, when it is needed, then the best documented interpretation is used, noted with its source in `docs/hardware-checks.md`, and kept in one place in the code so it can be corrected.<br>**AC3.** Given a later capture disagrees with an interpretation, when it is corrected, then the frame is added as a test case with personal identifiers removed. |

## Diagrams

### System context

The runner reads what is not verified in Telo Run. Telo Run waits for confirmation from the fitness
band.

![C4 system context for track hardware checks](diagrams/c4-context.png)

### Containers

The list is a document. A check keeps it in step with the requirements and the code.

![C4 container view for track hardware checks](diagrams/c4-container.png)

### Components

An interpretation has one identifier in the code and in the document.

![C4 component view for track hardware checks](diagrams/c4-component.png)

### Class structure

A check and an interpretation both have a state that only the owner's report can raise.

![Class diagram for track hardware checks](diagrams/class-structure.png)

### Behaviour — a capture corrects an interpretation

The frame is first a failing test (L2-111 AC3).

![Sequence diagram: a capture corrects an interpretation](diagrams/sequence-correct.png)
