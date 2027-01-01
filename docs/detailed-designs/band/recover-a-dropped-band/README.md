# Recover a dropped band

## Overview

A Bluetooth link can drop when the runner's arm shields the band, or when the band sleeps. This feature
notices a drop within a second, stops showing the old heart rate as live, and tries again by itself with
growing waits. The run goes on the whole time.

Local terms:

- **drop** — loss of the link reported by the browser, not asked for by the runner
- **retry plan** — waits of 1, 2, 4, 8 and then 15 seconds between attempts

## Description

### Building blocks

- **`BandReconnector`** (`infrastructure`) — listens for `gattserverdisconnected`, sets the state to
  `reconnecting` and runs the retry plan. It serves `FitProBand` and the heart rate monitor alike.
- **`retryDelay()`** (`domain`) — pure function from the attempt number to the wait.
- **`GattSubscriptions`** (`infrastructure`) — owns every characteristic listener in one map keyed by
  service and characteristic. Opening a key twice replaces the first listener, so a reconnection never
  doubles a reading.
- **`RunActivity`** (`api`) — tells the reconnector whether a run is in progress. It lifts the 2-minute
  limit that applies outside a run.
- **`HeartRateGate`** (`domain`) — stops counting old readings as live once the state changes. See
  [read heart rate](../read-heart-rate/README.md).

### Interfaces and data

```ts
retryDelay(attempt: number): 1000 | 2000 | 4000 | 8000 | 15000;
interface ReconnectPolicy { limitMs: number | null; }   // null during a run, 120000 outside
```

Nothing is stored. The device object of the session is kept, so a retry needs no chooser.

### Failure handling

- A retry that does not finish in 15 seconds counts as failed, and the next wait starts.
- "Stop trying" cancels the pending timer and any open attempt. The state becomes `notConnected`.
- Outside a run the plan ends after 2 minutes with the state `failed` and "Try again".
- A drop during start-up is part of the connect attempt and not a drop (L2-006).
- Disconnecting by choice removes the drop listener first, so it starts no retry.

### Security and privacy

A retry uses only the device the runner picked. It repeats the same allowed start-up frames (L2-017).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-008`](../../../specs/L2.md#l2-008-dropped-connections) | [`L1-002`](../../../specs/L1.md#l1-002-band-connection) | **Dropped connections.**<br>**AC1.** Given a connected device drops, when the browser reports the disconnection, then its state reads reconnecting within 1 second and its metrics stop counting as live.<br>**AC2.** Given a dropped device, when the app retries, then it waits 1, 2, 4, 8 and then 15 seconds between attempts, for as long as the run lasts, or for 2 minutes outside a run.<br>**AC3.** Given a retry succeeds, when readings return, then the metrics and their source labels update without the runner doing anything and the run has not ended.<br>**AC4.** Given retries are running, when the runner chooses to stop trying, then retries end and the run continues without heart rate.<br>**AC5.** Given 50 drops and reconnections in one session, when the listeners on the device are counted, then there is exactly one per subscribed characteristic. |

## Diagrams

### System context

The runner runs while using Telo Run. Telo Run reconnects to the fitness band.

![C4 system context for recover a dropped band](diagrams/c4-context.png)

### Containers

The reconnector lives in the app and needs no storage. The run only hears a change of state.

![C4 container view for recover a dropped band](diagrams/c4-container.png)

### Components

Drivers hand their link to one reconnector. Subscriptions have a single owner.

![C4 component view for recover a dropped band](diagrams/c4-component.png)

### Class structure

The reconnector depends on a `Link`, so unit tests drop and restore a hand-written fake.

![Class diagram for recover a dropped band](diagrams/class-structure.png)

### Behaviour — the band drops and returns during a run

The metrics stop counting as live at once. The run never changes state (L2-008).

![Sequence diagram: the band drops and returns during a run](diagrams/sequence-drop.png)
