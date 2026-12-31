# Connect a band

## Overview

Telo Run reads live heart rate, steps and calories from the runner's fitness band over Web Bluetooth.
Web Bluetooth is a browser feature that lets a page talk to a nearby device after the person picks it
from the browser's own list. Chrome and Edge on a computer or Android have it. Safari, Firefox and
every browser on an iPhone or iPad do not.

This feature is the band screen at `/band`: one connect action, one state in words, plain help for a
band that does not appear, and a clear reason where a browser cannot connect. A run never depends on
it.

Local terms:

- **device chooser** — the browser's own list of nearby devices, outside the app's control
- **support** — the reason a browser can or cannot connect, worked out before any press
- **remembered device** — name and identifier of a device that connected once

## Description

### Building blocks

- **`BandPage`** (`run`, route `/band`) — shows support, the connect action, the state, the battery,
  the help text, the heart rate monitor section, the simulated band section and diagnostics.
- **`BandStore`** (`run`) — turns connection results into one `BandView` and keeps the selected `Band`.
- **`bluetoothSupport()`** (`domain`) — pure function from facts to one of `ready`, `noWebBluetooth`,
  `appleMobile`, `notSecure`, `blocked` or `off`. `WebBluetoothSupport` (`infrastructure`) collects the
  facts: `isSecureContext`, `navigator.bluetooth`, `getAvailability()`, the platform and the touch
  points, because an iPad reports itself as a Mac.
- **`WebBluetoothConnector`** (`infrastructure`) — the only caller of `requestDevice` and `getDevices`.
  It applies the 15-second limit, checks services and lets go of a device that fails.
- **`DeviceRepository`** — stores the name and identifier of each remembered device.
- **`ConnectHelp`** (`components`) — says to disconnect the band from the FitPro2 app or turn off the
  phone's Bluetooth, because a band talks to one device at a time.

### Interfaces and data

```ts
type ConnectResult =
  | { kind: 'connected'; device: RememberedDevice }
  | { kind: 'cancelled' }
  | { kind: 'noAnswer' }          // 15 s passed, or the attempt failed sooner
  | { kind: 'notSupportedDevice' }
  | { kind: 'blocked'; support: BluetoothSupport };
```

The first search filters by the FitPro service or the Heart Rate Service. The second search sets
`acceptAllDevices` with the same optional services, for a band that does not advertise its service.
Whether the band appears in the first search is unknown (U-04), so both exist from the start.
Only a click handler calls `connect()`, because the browser demands a user gesture.

### Failure handling

| Case | Message | Next action |
| --- | --- | --- |
| Chooser closed | "No device chosen." Neutral, not an error | Connect again |
| Device missing | Asleep, out of range or connected elsewhere | "Show every nearby device" |
| 15 seconds without an answer | Out of reach or did not answer | "Try again" |
| Wrong device | Not a supported band or heart rate monitor. It is disconnected | "Choose another device" |
| No heart rate for 60 seconds | Repeats the FitPro2 advice | "Try again" or "Record diagnostics" |
| Bluetooth off or blocked | Names the cause and what to turn on | "Check again" |
| `getDevices` missing | None. The normal connect action shows | Connect |

### Security and privacy

Device names are untrusted. `cleanDeviceName()` removes control characters and cuts them to 40
characters (L2-090). The stored identifier is the browser's own random one. It is left out of exports
and logs, and "Forget this device" deletes it. No firmware-update service is in any list (L2-017).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-005`](../../../specs/L2.md#l2-005-browser-support-explained) | [`L1-002`](../../../specs/L1.md) | **Browser support explained.** Web Bluetooth works in Chrome and Edge in a secure context. Elsewhere the app says why the band cannot connect. |
| [`L2-006`](../../../specs/L2.md#l2-006-finding-and-connecting-a-device) | [`L1-002`](../../../specs/L1.md) | **Finding and connecting a device.** |
| [`L2-007`](../../../specs/L2.md#l2-007-remembered-devices) | [`L1-002`](../../../specs/L1.md) | **Remembered devices.** |
| [`L2-021`](../../../specs/L2.md#l2-021-help-connecting-the-band) | [`L1-005`](../../../specs/L1.md) | **Help connecting the band.** |

## Diagrams

### System context

The runner connects a band in Telo Run. Telo Run subscribes to the fitness band. Telo Run subscribes
to the heart rate monitor.

![C4 system context for connect a band](diagrams/c4-context.png)

### Containers

The app talks to the band through the browser. Only the device's name and identifier are stored.

![C4 container view for connect a band](diagrams/c4-container.png)

### Components

`BandStore` asks for support first, then hands the press to the connector. The page renders one
view.

![C4 component view for connect a band](diagrams/c4-component.png)

### Class structure

`ConnectResult` is a value, so every ending of an attempt has a name and a message.

![Class diagram for connect a band](diagrams/class-structure.png)

### Behaviour — the runner connects a band

The chooser opens only from the press. An attempt ends within 15 seconds (L2-006).

![Sequence diagram: the runner connects a band](diagrams/sequence-connect.png)

### Behaviour — the band screen explains an unsupported browser

Support is known before the runner presses anything (L2-005).

![Sequence diagram: the band screen explains an unsupported browser](diagrams/sequence-support.png)
