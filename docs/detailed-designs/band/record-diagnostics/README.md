# Record diagnostics

## Overview

Some FitPro bytes are interpretations that only the real band can confirm. Diagnostic recording lets the
owner capture the raw frames, write down what the band itself showed at that moment, and save the result
as a text file for a later correction. Recording is off until the runner turns it on.

Local terms:

- **entry** — one frame sent or received, or one note, with its time
- **tap** — point in the driver where frames can be copied

## Description

### Building blocks

- **`FrameTap`** (`api`) — interface the drivers call with each frame. `NoTap` is the default and does
  nothing, so frames are not even copied while recording is off.
- **`DiagnosticRecorder`** (`infrastructure`) — implements `FrameTap` while recording. It writes batches of
  entries to the `diagnostics` area once a second.
- **`RecordingLimit`** (`domain`) — drops the oldest entries beyond 20,000 entries or 3 MB, and counts
  them.
- **`recordingText()`** (`domain`) — turns entries into the saved text file.
- **`FileSaver`** (`api`) — downloads a file through an object address. It releases the address after use.
- **`DiagnosticsPanel`** (`components`) — switch, entry count, note field, "Save recording" and
  "Delete recording", on `/band`.

### Interfaces and data

```ts
interface FrameEntry {
  at: number;                       // ms since recording began
  direction: 'in' | 'out' | 'note';
  service: string; characteristic: string;
  hex: string;                      // "CD 00 06 …"
  meaning: string;                  // decoder's result, or "ignored: wrong length"
}
```

The file starts with the app version, start time, device name and number of dropped entries. Each entry
is one line. Notes are quoted.

### Failure handling

- Full storage stops the recording, keeps what is stored and says so once. The run and the band go on.
- A reload ends the recording and keeps its entries, which can still be saved.
- A failed download leaves the recording in place with "Try again".

### Security and privacy

The panel warns that the file holds device names and heart rate data before it saves. Nothing is sent
anywhere. Recordings are left out of exports (L2-083) and removed by "Delete all data" (L2-085).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-009`](../../../specs/L2.md#l2-009-diagnostic-recording) | [`L1-002`](../../../specs/L1.md#l1-002-band-connection) | **Diagnostic recording.** The owner records raw frames so that uncertain bytes can be checked later.<br>**AC1.** Given the runner turns on diagnostic recording in the band screen, when a device sends or is sent bytes, then each frame is stored with a millisecond time, direction, service, characteristic, hexadecimal bytes and what the decoder made of it.<br>**AC2.** Given diagnostic recording is off, when devices are used, then no frame is stored. It is off by default.<br>**AC3.** Given a recording, when it reaches 20,000 entries or 3 MB, then the oldest entries are dropped and the file states how many.<br>**AC4.** Given a recording in progress, when the runner adds a note such as the value the band itself shows, then the note is stored with its time.<br>**AC5.** Given a recording, when the runner saves it, then a text file is downloaded and nothing is sent anywhere, and the screen warns that the file contains device names and heart rate data. |

## Diagrams

### System context

The runner records raw frames in Telo Run. Telo Run copies frames of the fitness band. Telo Run
saves the recording to the files of the runner.

![C4 system context for record diagnostics](diagrams/c4-context.png)

### Containers

The recording stays in the browser's database until the owner saves it as a file.

![C4 container view for record diagnostics](diagrams/c4-container.png)

### Components

Drivers know only the tap. The recorder can be absent.

![C4 component view for record diagnostics](diagrams/c4-component.png)

### Class structure

`NoTap` and `DiagnosticRecorder` both implement `FrameTap`, so a driver has one code path.

![Class diagram for record diagnostics](diagrams/class-structure.png)

### Behaviour — the owner records frames and saves them

Frames are copied only while recording is on (L2-009).

![Sequence diagram: the owner records frames and saves them](diagrams/sequence-record.png)
