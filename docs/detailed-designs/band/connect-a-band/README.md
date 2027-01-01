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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-005`](../../../specs/L2.md#l2-005-browser-support-explained) | [`L1-002`](../../../specs/L1.md#l1-002-band-connection) | **Browser support explained.** Web Bluetooth works in Chrome and Edge in a secure context. Elsewhere the app says why the band cannot connect.<br>**AC1.** Given a browser without Web Bluetooth, when the band screen opens, then it says that this browser cannot connect to Bluetooth devices, names Chrome and Edge on a computer or Android as the way to connect, and says that running without a band works fully (L2-014) and offers the simulated band.<br>**AC2.** Given an iPhone or iPad, when the band screen opens, then it says that Safari, Chrome and Edge there cannot connect, and names an Android tablet or a computer as the way to connect, instead of telling the runner to install Chrome.<br>**AC3.** Given a page that is not in a secure context, when the band screen opens, then it says that connecting needs HTTPS or localhost.<br>**AC4.** Given Web Bluetooth is present but Bluetooth is off or blocked by the system or a policy, when the runner opens the band screen, then it names that cause, what to turn on and an action to check again.<br>**AC5.** Given any of these cases, when the runner starts a run, then every feature except the device connection works. |
| [`L2-006`](../../../specs/L2.md#l2-006-finding-and-connecting-a-device) | [`L1-002`](../../../specs/L1.md#l1-002-band-connection) | **Finding and connecting a device.**<br>**AC1.** Given the band screen, when it shows, then it has one connect action and one state in words: not connected, connecting, connected, reconnecting or failed. A standard heart rate monitor is offered below the band as another source.<br>**AC2.** Given the runner presses connect, when the browser's device chooser is requested, then the request comes only from that press and filters for the device type asked for.<br>**AC3.** Given the runner's device is missing from the chooser, when they return, then the app offers a second search that lists every nearby device, and hints that the device is asleep, out of range or connected elsewhere.<br>**AC4.** Given the runner closes the chooser without a choice, when the band screen returns, then it shows a neutral message, not an error.<br>**AC5.** Given a chosen device, when connecting and starting it up has not finished within 15 seconds or fails sooner, then the attempt ends, the app lets go of the device, says that it was out of reach or did not answer, and offers to try again. A device that connects but sends no heart rate stays connected and follows L2-021.<br>**AC6.** Given a chosen device that offers none of the supported services, when the connection is checked, then the app says it is not a supported band or heart rate monitor and disconnects it.<br>**AC7.** Given a connected device, when the runner chooses disconnect, then the app stops listening and shows it as not connected within 2 seconds. |
| [`L2-007`](../../../specs/L2.md#l2-007-remembered-devices) | [`L1-002`](../../../specs/L1.md#l1-002-band-connection) | **Remembered devices.**<br>**AC1.** Given a device connected once, when the app opens again in a browser that lets it list permitted devices, then the band screen offers to reconnect it by name in one press without the chooser.<br>**AC2.** Given a browser that cannot list permitted devices, when the band screen opens, then the normal connect action is offered and no error shows.<br>**AC3.** Given a remembered device, when the runner chooses to forget it, then its stored name and identifier are deleted from the device. |
| [`L2-021`](../../../specs/L2.md#l2-021-help-connecting-the-band) | [`L1-005`](../../../specs/L1.md#l1-005-heart-rate-and-band) | **Help connecting the band.**<br>**AC1.** Given the runner chooses the band, when the connect step shows, then it says to disconnect the band from the FitPro2 phone app first, or turn off Bluetooth on the phone, because a band talks to one device at a time.<br>**AC2.** Given the band did not connect or sent no heart rate within 60 seconds of connecting, when the message shows, then it repeats that advice, offers to try again and offers diagnostic recording.<br>**AC3.** Given the band stays silent, when the runner starts a run, then nothing is blocked and heart rate reads "—". |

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
