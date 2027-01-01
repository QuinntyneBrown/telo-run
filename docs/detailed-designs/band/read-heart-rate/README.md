# Read heart rate

## Overview

Heart rate reaches Telo Run from the band or from a standard Bluetooth monitor, such as a chest strap.
Either one can send a value that is wrong, or stop sending without disconnecting. This feature decides
which readings count, which device is used when both are present, and when an old value stops being true.
It also shows the band's battery.

Local terms:

- **valid reading** — heart rate from 30 to 240 bpm
- **stale** — older than 10 seconds from a monitor, or 30 seconds from the band
- **skin contact** — monitor's own flag that it touches the skin

## Description

### Building blocks

- **`HeartRateMonitor`** (`api`) — interface for a standard monitor. `HeartRateMonitorDriver`
  (`infrastructure`) is its one implementation. It subscribes to `0x2A37` and reads the Battery Service.
- **`decodeHeartRate()`** (`domain`) — reads the flags byte, then an 8-bit or 16-bit little-endian value.
- **`HeartRateGate`** (`domain`) — takes readings from both sources and the time, and returns one
  `HeartRateView`. It owns the range, the stale limits and the choice of source.
- **`batteryNotice()`** (`domain`) — returns a low-battery message once in a session.
- **`BandBattery`** (`components`) — shows a percentage, or "Battery not reported".

### Interfaces and data

```ts
type HeartRateView =
  | { kind: 'live'; bpm: number; source: 'measured' | 'simulated'; device: string }
  | { kind: 'none'; reason: 'notConnected' | 'signalLost' | 'noSkinContact' | 'waiting' };
```

`RunSession` calls the gate on each reading and each tick. The engine receives only live values, so a
stale value can enter neither the calories nor the recorded points.

### Failure handling

- A value outside 30 to 240 bpm is ignored and does not refresh the time of the last valid reading.
- A stale source reads "—" with "Signal lost". The next valid value shows within 1 second.
- No skin contact reads "—" with "No skin contact", even while numbers arrive.
- When the monitor goes stale and the band is live, the band is used and named.
- A missing Battery Service reads "Battery not reported", never 0 %.

### Security and privacy

Frames are untrusted bytes. The decoder accepts any length from 0 to 512 without throwing (L2-090).
Heart rate is stored only with a run, on the device, and never in a log.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-018`](../../../specs/L2.md#l2-018-standard-heart-rate-monitors) | [`L1-005`](../../../specs/L1.md#l1-005-heart-rate-and-band) | **Standard heart rate monitors.** The brief asks for the standard service too. U-05 records what is open about it. Tests use a stand-in for the browser's Bluetooth interface.<br>**AC1.** Given a device with the Heart Rate Service (`0x180D`), when it is connected, then the app subscribes to Heart Rate Measurement (`0x2A37`).<br>**AC2.** Given the frames `00 8E` and `01 2C 01`, when they are decoded, then the values are 142 bpm and 300 bpm, and the second is rejected under L2-022.<br>**AC3.** Given a frame whose flags say that skin contact is supported but not detected, when it arrives, then heart rate reads "—" with "No skin contact".<br>**AC4.** Given a device with the Battery Service (`0x180F`), when it is connected, then its battery level shows on the band screen. |
| [`L2-022`](../../../specs/L2.md#l2-022-valid-and-stale-heart-rate) | [`L1-005`](../../../specs/L1.md#l1-005-heart-rate-and-band) | **Valid and stale heart rate.**<br>**AC1.** Given a heart rate reading, when it is outside 30 to 240 bpm, then it is ignored.<br>**AC2.** Given no valid reading for 10 seconds from a standard monitor or 30 seconds from the band, when the metric updates, then it reads "—" with "Signal lost", never the old value.<br>**AC3.** Given readings return, when the first valid one arrives, then the value shows again within 1 second.<br>**AC4.** Given both a band and a standard monitor are connected, when heart rate shows, then the standard monitor is used and the screen names it. |
| [`L2-023`](../../../specs/L2.md#l2-023-band-battery) | [`L1-005`](../../../specs/L1.md#l1-005-heart-rate-and-band) | **Band battery.**<br>**AC1.** Given a band that reports its battery level, when it is connected, then the level shows in percent on the band screen.<br>**AC2.** Given a level of 15 % or less, when it is first reported in a session, then one message says the band is low. In a run it does not cover the metrics or the pause control, and it leaves by itself after 8 seconds or when dismissed.<br>**AC3.** Given a band that reports no level, when the band screen shows, then it reads "Battery not reported", never 0 %. |

## Diagrams

### System context

The runner wears a band or monitor while using Telo Run. Telo Run reads heart rate and battery from
the fitness band. Telo Run reads heart rate and battery from the heart rate monitor.

![C4 system context for read heart rate](diagrams/c4-context.png)

### Containers

Both devices end in one view of heart rate.

![C4 container view for read heart rate](diagrams/c4-container.png)

### Components

`HeartRateGate` is the only place that decides whether a heart rate is live.

![C4 component view for read heart rate](diagrams/c4-component.png)

### Class structure

The gate holds two last readings and no timer. It is given the time.

![Class diagram for read heart rate](diagrams/class-structure.png)

### Behaviour — a signal goes quiet and returns

An old value is replaced by a dash at the limit (L2-022).

![Sequence diagram: a signal goes quiet and returns](diagrams/sequence-stale.png)
