# Read the FitPro band

## Overview

The runner's band is a Brookstone Smart Health & Fitness Band. It speaks FitPro, a protocol used by many
low-cost bands with the FitPro2 phone app. FitPro has no public specification. The Gadgetbridge project
has published what its authors learned. This feature restates those facts and builds a driver from
them. It copies no Gadgetbridge code.

The real band is not available during the build. Every byte whose meaning is uncertain has a chosen
interpretation, kept in one file and listed in `docs/hardware-checks.md`.

Local terms:

- **frame** — one FitPro message, starting with `CD`
- **group** and **command** — two bytes that name what a frame is about
- **command gate** — the single function through which every write to the band passes
- **contract tests** — one test suite that both band implementations pass

## Description

### Building blocks

- **`Band`** (`api`) — the interface. Its two implementations are **`FitProBand`** and
  [`SimulatedBand`](../simulate-a-band/README.md). Screens and run code import only the interface.
- **`FitProBand`** (`infrastructure`) — Web Bluetooth driver. It opens the service, subscribes, starts
  heart rate, acknowledges frames, and asks again after 30 seconds of silence.
- **`fitProFrames`** (`domain`) — builds and decodes frames. It knows no Bluetooth type.
- **`FitProAssembler`** (`domain`) — joins notifications into whole frames by the length field, up to 512
  bytes, and drops what does not begin with `CD`.
- **`FITPRO_FACTS`** (`domain`) — one constant object with each service, group, command and offset, and
  a comment naming its source and its row in `docs/hardware-checks.md`.
- **`FitProCommandGate`** (`domain`) — takes a characteristic and bytes, and answers `allowed` or
  `refused`. It allows one characteristic and the fixed list below.
- **`HeartRateMonitorDriver`** (`infrastructure`) — belongs to
  [read heart rate](../read-heart-rate/README.md). It has no write path at all.

### Frame layout

Every frame is `CD`, a 16-bit big-endian count of the bytes that follow, group, `01`, command, 16-bit
big-endian payload length, payload. Offsets count from 0.

| Purpose | Bytes | Status |
| --- | --- | --- |
| Service, write, notify | `6e400001-…`, `6e400002-…`, `6e400003-b5a3-f393-e0a9-e50e24dcca9d` | Service is an interpretation (U-04) |
| Heart rate on | `CD 00 06 12 01 18 00 01 01` | Payload is an interpretation |
| Heart rate off | `CD 00 06 12 01 18 00 01 00` | Interpretation |
| Heart rate value | Group `15`, command `0E`, unsigned byte at 19 | From two sample frames |
| Day totals | Group `15`, command `0C`: steps, 32-bit at 10; calories, 16-bit at 18 | As documented |
| Acknowledgement | `DC` frame, following the source's rule | The length rule is unclear |
| Start-up list | Documented frames, sent only if the band stays silent without them | Partly unexplained |

Writes are cut into pieces of at most 20 bytes and sent one at a time.

### Failure handling

- A frame with a wrong header, wrong length or too few bytes is ignored and counted. The count shows
  only in diagnostics.
- After 30 seconds without a heart rate value the driver sends heart rate on again, at most once every
  30 seconds. Silence for 60 seconds brings the help text back (L2-021).
- A refused write throws in tests and is logged in the published app. The band stays connected.
- A failed heart rate off frame does not stop the disconnection.

### Security and privacy

The gate forbids every other characteristic. The connector's service list has no firmware-update
service, among them `00010203-0405-0607-0809-0a0b0c0d1912` and `0xFE59`, and a build check fails if one
is added. Other body readings in a heart rate frame are dropped by the decoder. They are neither shown
nor stored outside a diagnostic recording.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-017`](../../../specs/L2.md#l2-017-only-known-commands-reach-the-band) | [`L1-004`](../../../specs/L1.md) | **Only known commands reach the band.** The [device decisions](../../../../AGENTS.md#devices) forbid any write to the band's firmware-update service. |
| [`L2-019`](../../../specs/L2.md#l2-019-one-band-interface-two-implementations) | [`L1-005`](../../../specs/L1.md) | **One band interface, two implementations.** |
| [`L2-020`](../../../specs/L2.md#l2-020-fitpro-band-driver) | [`L1-005`](../../../specs/L1.md) | **FitPro band driver.** Facts are restated from the Gadgetbridge [protocol page](https://gadgetbridge.org/internals/specifics/fitpro-protocol/) and FitPro source. No code is copied. The owner's band has not been checked: U-04 lists the uncertain bytes. |

## Diagrams

### System context

The runner wears the band while using Telo Run. Telo Run reads frames from, and writes listed
commands to the fitness band.

![C4 system context for read the FitPro band](diagrams/c4-context.png)

### Containers

The driver runs in the app. Nothing it decodes leaves the device.

![C4 container view for read the FitPro band](diagrams/c4-container.png)

### Components

Bytes enter through the driver and leave the domain functions as checked values. Every write passes
the gate.

![C4 component view for read the FitPro band](diagrams/c4-component.png)

### Class structure

Two classes implement `Band`. The driver depends on pure functions for every byte.

![Class diagram for read the FitPro band](diagrams/class-structure.png)

### Behaviour — the band starts streaming

The gate checks each write. The decoder returns heart rate only (L2-017, L2-020).

![Sequence diagram: the band starts streaming](diagrams/sequence-stream.png)
