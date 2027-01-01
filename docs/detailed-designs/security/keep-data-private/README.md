# Keep data private

## Overview

Telo Run has no account, no server of its own and no analytics. The only other party is YouTube, and only after
the runner chooses it. This feature proves each of these on every build, and explains them in plain words on one
page.

Local terms:

- **own origin** — address the app was loaded from
- **third party** — any other origin

## Description

### Building blocks

- **`PrivacyPage`** (`run`, route `/privacy`) — what is stored, where, what YouTube receives, and how to export and
  delete. It is linked from settings, help, Home's footer and the YouTube notice.
- **`AppLog`** (`api`, `infrastructure`) — the only way to log. It takes a fixed event name and a list of allowed
  facts. It has no parameter for free values.
- **`privacy.check.mjs`** — searches built files for other origins, cookies, analytics, remote error reporting and
  remote fonts.
- **`dependencies.check.mjs`** — runs `npm audit` for shipped packages and compares each package with an allowed
  list. It needs a network, so it runs before a release and not with the tests.
- **`static-only.check.mjs`** — proves that the build holds only static files.

### What leaves the device

| Request | When | Holds |
| --- | --- | --- |
| App, course and runner files | First load, offline download, updates | Nothing about the runner |
| YouTube script and frame | After the notice is accepted and music is played | The video identifier and the app's origin |

Nothing else is sent. There is no sign-in, so there is no authentication, authorisation or session. No other
person's data is reachable.

### If a backend is added

It needs its own requirements and design. Its data access shall sit behind the repository interfaces in
[architecture](../../architecture.md#data-access). Its tests shall use hand-written fakes and no database of any
kind. `no-database-in-tests.check.mjs` fails when a test file imports a database driver, a container library or an
in-memory database.

### Interfaces and data

```ts
type LogFact = { area?: StoreArea; code?: string; count?: number; screen?: string; file?: string };
interface AppLog { error(event: LogEvent, fact?: LogFact): void; recent(): Promise<readonly LogEntry[]>; clear(): Promise<void>; }
```

`LogEvent` is a closed list of names. An `Error` keeps its type and the first line of its stack within the app's own
files. Its message is dropped, because a message can hold a value.

### Failure handling

- A log that cannot be written is dropped. It never raises an error of its own.
- A failed audit stops the release and not the tests.

### Security and privacy

The privacy page states what is true of this design, including that the browser does not encrypt stored data. It
makes no promise about YouTube, and links to YouTube's own terms.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-087`](../../../specs/L2.md#l2-087-no-account-and-no-backend) | [`L1-021`](../../../specs/L1.md#l1-021-security-and-privacy) | **No account and no backend.**<br>**AC1.** Given the app, when it is used, then it asks for no account, email, password or name, and sets no cookie of its own.<br>**AC2.** Given the published app, when its parts are listed, then it is static files only, with no server code. Authentication and authorisation of users do not apply because no one else's data is reachable.<br>**AC3.** Given a backend is ever added, when its tests are checked, then they use no database of any kind. |
| [`L2-088`](../../../specs/L2.md#l2-088-no-analytics-no-other-parties) | [`L1-021`](../../../specs/L1.md#l1-021-security-and-privacy) | **No analytics, no other parties.**<br>**AC1.** Given a whole run with no music, when requests are checked, then every one goes to the app's own origin.<br>**AC2.** Given a YouTube mode, when requests are checked, then the only other origins contacted by the app's page are YouTube's.<br>**AC3.** Given the app and its dependencies, when they are checked, then there is no analytics, advertising, tracking or remote error reporting, and fonts are served by the app. |
| [`L2-091`](../../../specs/L2.md#l2-091-privacy-page-and-logs) | [`L1-021`](../../../specs/L1.md#l1-021-security-and-privacy) | **Privacy page and logs.**<br>**AC1.** Given any screen outside a run, when the runner looks for privacy, then the page is at most two presses away and says what is stored, where, what YouTube receives and how to export and delete.<br>**AC2.** Given the app's logs, when they are written, then they stay on the device, and contain no height, weight, heart rate, device identifier or name.<br>**AC3.** Given dependencies, when they are checked before each release, then there is no known vulnerability rated high or critical in what is shipped. |

## Diagrams

### System context

The runner reads how data is handled in Telo Run. Telo Run sends a video identifier to YouTube. Telo
Run downloads files from the static host.

![C4 system context for keep data private](diagrams/c4-context.png)

### Containers

The only arrows that leave the device go to the static host and, after consent, to YouTube.

![C4 container view for keep data private](diagrams/c4-container.png)

### Components

Three checks and one page cover the same statements.

![C4 component view for keep data private](diagrams/c4-component.png)

### Class structure

`AppLog` offers no parameter that could carry a personal value.

![Class diagram for keep data private](diagrams/class-structure.png)

### Behaviour — an error is logged without personal values

The message of an error is dropped, because it can hold a value (L2-091 AC2).

![Sequence diagram: an error is logged without personal values](diagrams/sequence-log.png)
