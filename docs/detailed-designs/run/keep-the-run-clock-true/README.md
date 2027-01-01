# Keep the run clock true

## Overview

Time is the foundation of pace, distance and race results. Browsers slow timers in hidden tabs, clocks
change with time zones, and devices sleep. This feature gives the run one clock that never goes back,
tells a hidden tab from a sleeping device, and keeps the screen awake while the runner runs.

Local terms:

- **monotonic clock** — browser clock that only moves forward, `performance.now()`
- **heartbeat** — message each second from a worker, which browsers do not slow down like a page
- **wake lock** — browser permission to keep the screen on

## Description

### Building blocks

- **`BrowserClock`** (`infrastructure`) — implements `MonotonicClock` with `performance.now()`. The wall
  clock is read once, for the date of the run.
- **`HeartbeatWorker`** (`infrastructure`) — sends a numbered tick each second.
- **`SleepDetector`** (`domain`) — compares ticks. A gap of more than 5 seconds between two of them means
  the device slept or froze the page. Late delivery to a slowed page is not a gap, because each tick
  carries the worker's own time.
- **`RunSession`** — on a sleep it pauses the engine at the time of the last heartbeat.
- **`ScreenAwake`** (`api`) — interface with `hold()` and `release()`. `WakeLockScreen`
  (`infrastructure`) uses the Screen Wake Lock API.
- **`WakePolicy`** (`run`) — holds the lock while running, asks again when the tab is shown, and releases
  it at the end or after 10 minutes of pause.

### Interfaces and data

```ts
interface Heartbeat { readonly ticks: Observable<{ number: number; at: number }>; }
interface ScreenAwake {
  readonly state: Signal<'held' | 'released' | 'unavailable'>;
  hold(): Promise<void>; release(): Promise<void>;
}
```

The engine is told the time of each command, so a page that is slowed to one timer a minute still gives
exact time and distance when it wakes. Worker times are matched to the page's clock with one offset taken
at the start of the run, because each has its own origin.

### Failure handling

- **The device slept.** The run is paused at the last heartbeat, and the screen says "Paused when the
  device slept".
- **The worker cannot start.** The page's own tick serves as the heartbeat. A gap then counts as sleep
  only when the page was visible, so a hidden tab is never paused by mistake.
- **The wake lock is refused or missing.** One message suggests changing the device's sleep setting. The
  run goes on.
- **The system releases the lock**, for example in battery saving. The policy asks once more when the tab
  is next shown.

### Security and privacy

The worker is the app's own file, allowed by `worker-src 'self'`. It receives and sends only times.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-094`](../../../specs/L2.md#l2-094-accurate-time) | [`L1-022`](../../../specs/L1.md#l1-022-speed-and-long-run-stability) | **Accurate time.**<br>**AC1.** Given a run, when time is measured, then it comes from a clock that never goes back or jumps, and a change of the device's clock or time zone does not affect it.<br>**AC2.** Given a two-hour run, when its time is compared with a reference clock, then it differs by at most 0.5 seconds.<br>**AC3.** Given the device sleeps during a run, when it wakes, then the run is paused at the moment it slept, and the app says so.<br>**AC4.** Given tests, when they need time to pass, then the clock can be driven faster without fixed waits. |
| [`L2-095`](../../../specs/L2.md#l2-095-screen-stays-on) | [`L1-022`](../../../specs/L1.md#l1-022-speed-and-long-run-stability) | **Screen stays on.**<br>**AC1.** Given a run, when the browser supports it, then the screen is kept awake, also after the tab was hidden and shown again.<br>**AC2.** Given the run ends or is paused for 10 minutes, when that happens, then the screen is allowed to sleep.<br>**AC3.** Given a browser that refuses or lacks the feature, when a run starts, then one message suggests changing the device's sleep setting, and the run is not affected. |

## Diagrams

### System context

The runner runs with the screen on in Telo Run. Telo Run keeps the screen awake on the tablet
system.

![C4 system context for keep the run clock true](diagrams/c4-context.png)

### Containers

A worker ticks beside the page. The page decides whether a silence was sleep.

![C4 container view for keep the run clock true](diagrams/c4-container.png)

### Components

The detector is a pure class, so tests give it ticks instead of time.

![C4 component view for keep the run clock true](diagrams/c4-component.png)

### Class structure

Interfaces separate the browser's clock, worker and lock from the rules that use them.

![Class diagram for keep the run clock true](diagrams/class-structure.png)

### Behaviour — the device sleeps, and a tab is hidden

Only a gap in the worker's own times counts as sleep (L2-093, L2-094).

![Sequence diagram: the device sleeps, and a tab is hidden](diagrams/sequence-sleep.png)
