# Architecture

This page describes what every feature design shares: the parts of Telo Run, the rules between them,
the interfaces, the stored data, failure handling and security. A feature design names only what its
slice adds. No application code exists yet, so every type, file and command here is a design.

## Decisions that shape the system

| Decision | Reason | Requirements |
| --- | --- | --- |
| Static files only. No server code, account or cookie. | The brief needs none for the MVP. | L2-087 |
| No treadmill interface of any kind. | The owner left every treadmill connection out. | L2-016 |
| A pure `domain` library holds every calculation. | Exact unit tests run without a browser. | L2-107 |
| Every browser service sits behind an interface in `api`. | Tests replace storage, time and Bluetooth. | L2-019, L2-107 |
| One run engine, fed by time-stamped commands. | A throttled tab, a fast test clock and a recovery give the same result. | L2-093, L2-094 |
| The 3D scene reads a run and never changes it. | A lost renderer cannot touch the clock or distance. | L2-065, L2-106 |
| The simulated band ships in the published app. | It serves demonstrations as well as tests. | L2-024, L2-025 |

Each significant choice becomes a record in `docs/adr/` when its first slice is built (L2-107).
[Dependencies](dependencies.md#decision-records) lists the records.

## System context

One runner uses the app. The treadmill console has no link to it: the runner copies the console's
speed by hand. The band, a standard heart rate monitor and YouTube are optional.

![C4 system context for Telo Run](diagrams/system-context.png)

## Containers

The browser downloads everything from a static host. The run itself needs only the app and
IndexedDB. The world module, the course cache and the service worker add to it.

![C4 container view for Telo Run](diagrams/containers.png)

| Container | Technology | Holds |
| --- | --- | --- |
| Telo Run app | Angular 22, TypeScript | Screens, run session, rules, device drivers |
| World module | Three.js, `three/webgpu` | Scene, camera, figures, quality tiers. A dynamic import loads it |
| Heartbeat worker | Web Worker | One tick a second, used to tell a sleeping device from a hidden tab |
| Service worker | `@angular/service-worker` | App shell files of one version |
| `telo-run` database | IndexedDB | All personal data |
| Course cache | Cache Storage, `telo-run-course-<version>` | Course and runner files, nothing personal |

## Workspace and libraries

The Angular workspace is `frontend/`, with one application and six libraries under
`frontend/projects/`. An arrow means "may import". Lint rules enforce the table (L2-107).

![Library dependencies](diagrams/libraries.png)

| Project | Package | Holds | May import |
| --- | --- | --- | --- |
| `run` | application | Routes, pages, `RunSession`, stores, providers | every library |
| `components` | `@telo-run/components` | Presentational components and design tokens | `api`, `domain` |
| `api` | `@telo-run/api` | Interfaces, injection tokens, view types | `domain` types |
| `domain` | `@telo-run/domain` | Metrics, calories, pacing, standings, codecs, validation | nothing |
| `infrastructure` | `@telo-run/infrastructure` | Bluetooth, storage, clock, wake lock, downloads | `api`, `domain` |
| `music` | `@telo-run/music` | YouTube player adapter | `api`, `domain` |
| `world` | `@telo-run/world` | Three.js scene. Only a dynamic import reaches it | `api`, `domain` |

`domain` imports no Angular, Three.js or browser device type. Only `infrastructure` names
`navigator.bluetooth` or `indexedDB`. Only `run` binds an interface to its implementation.

## Interfaces

These contracts live in `api`. A design that adds a member names it in its own Description.

```ts
type MetricSource = 'measured' | 'calculated' | 'estimated' | 'entered' | 'simulated';
type ConnectionState = 'notConnected' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

interface MonotonicClock { now(): number; every(ms: number, tick: () => void): Release; }
type Release = () => void;

interface Reading<T> { value: T; at: number; device: string; simulated: boolean; }
interface BandTotals { steps: number; calories: number; }
type Battery = { kind: 'level'; percent: number } | { kind: 'notReported' };

interface Band {
  readonly state: Signal<ConnectionState>;
  readonly battery: Signal<Battery>;
  readonly heartRate: Observable<Reading<number>>;
  readonly totals: Observable<Reading<BandTotals>>;
  connect(search: 'supported' | 'all'): Promise<ConnectResult>;
  reconnect(device: RememberedDevice): Promise<ConnectResult>;
  stopTrying(): void;
  disconnect(): Promise<void>;
}

interface LocalStore {
  read<T>(area: StoreArea, key: string): Promise<T | undefined>;
  list<T>(area: StoreArea, range?: KeyRange): Promise<readonly T[]>;
  transact(areas: readonly StoreArea[], work: (tx: StoreWriter) => void): Promise<void>;
}

interface RunRepository {
  save(run: StoredRun, points: RunPoints): Promise<SaveResult>;
  summaries(): Promise<readonly RunSummary[]>;
  points(id: RunId): Promise<RunPoints>;
  correct(id: RunId, correction: DistanceCorrection | null): Promise<void>;
  remove(id: RunId): Promise<RemovedRun>;
  restore(run: RemovedRun): Promise<void>;
}

interface CourseScene {
  open(host: HTMLElement): Promise<boolean>;   // false: this device cannot draw it
  show(frame: RaceFrame): void;
  close(): void;
}

interface MusicPlayer {
  readonly state: Signal<PlayerState>;
  play(entry: PlaylistEntry): Promise<void>;
  pause(): void;
  resume(): void;
  setVolume(percent: number): void;
  close(): void;
}
```

`CourseScene` gains the choice of a camera and of quality with the designs that need them.

The `Band` built so far has `name`, `state`, `battery`, `heartRate`, `totals`, `connect()` and `disconnect()`. The search, remembered
devices and `stopTrying()` join it with [connect a band](band/connect-a-band/README.md).

`Band` has exactly two implementations, `SimulatedBand` and `FitProBand` (L2-019). A standard
monitor uses a separate interface, `HeartRateMonitor`, so it never counts as a third band.

### Data access

Screens and stores never see IndexedDB. They ask a repository: `ProfileRepository`,
`WeightRepository`, `RunRepository`, `RunDraftRepository`, `PlaylistRepository`,
`SettingsRepository` or `DeviceRepository`. Each repository depends on `LocalStore`, which has two
implementations:

- **`IndexedDbStore`** keeps data in the browser.
- **`MemoryStore`** keeps data for the session when storage is blocked (L2-082). Unit tests use the
  same class, so no unit test opens a database.

The MVP has no backend. If one is added, its data access shall sit behind the same repository
interfaces. Its tests shall replace them with hand-written fakes and shall not use a database of any
kind (L2-087).

## The run

`RunEngine` in `domain` is the one owner of a run. It is a plain state machine: `ready`, `countdown`,
`running`, `paused`, `resuming`, `finished` and `ended`. It holds no timer. `RunSession` in `run`
passes it commands stamped by `MonotonicClock`.

![Run data flow](diagrams/run-flow.png)

1. A command arrives: start, speed, incline, heart rate, pause, resume, end or advance.
2. `RunEngine` moves its state to the command's time. Distance is the exact sum of each speed held
   for its own time, so the tick rate has no effect on it.
3. It returns a `RunSnapshot` and any `RunEvent`, such as a completed kilometre or a pass.
4. `RunSession` publishes the snapshot as a signal, twice a second at most.
5. The screen, scene, map, announcer and draft writer each read it. None writes back.

A failure in a reader stops at the reader. `RunSession` calls each one through `guard()`, which logs
the error and lets the rest go on (L2-106).

## Stored data

The database is `telo-run`, version 1. Values are in metres, seconds, kilograms and bpm.

![Stored data model](diagrams/data-model.png)

| Area | Key | Contents | Written by |
| --- | --- | --- | --- |
| `profile` | `me` | Height, optional birth year and sex, goal weight | Keep height and weight |
| `weights` | local date | One weight a day | Keep height and weight |
| `runs` | run ID | Summary, sources, results, correction | Start, pause and end |
| `runPoints` | run ID | 16 bytes for each second of running time | Start, pause and end |
| `runDraft` | `current` | Run in progress: plan, state, totals | Recover an interrupted run |
| `draftPoints` | sequence number | Points of 5 seconds each | Recover an interrupted run |
| `playlist` | `entries` | Ordered entries, up to 200 | Manage the playlist |
| `settings` | `app` | Units, motion, view, music mode, last race | Settings screens |
| `devices` | device ID | Name and identifier of a remembered device | Connect a band |
| `diagnostics` | sequence number | Raw frames, only while recording | Record diagnostics |
| `log` | sequence number | Last 200 errors, with no personal value | Explain and contain failures |

A run point holds elapsed milliseconds (4 bytes), distance in millimetres (4), speed in hundredths of
a km/h (2), incline in half percents (1), heart rate (1), heart rate source (1) and 3 reserved bytes.
Two hours take 115,200 bytes, below the 1 MB of L2-040.

A distance correction is stored beside the raw points and never changes them. Readers apply it
through `correctedRun()`, so undoing it restores the exact values (L2-012).

Each area has a validator in `domain`. A record that fails it is set aside and reported, and the
rest loads (L2-090). A version number leads every migration (L2-082).

## Failure handling

| Part that fails | What the runner sees | What goes on |
| --- | --- | --- |
| Band drops | "—" for heart rate, and "Reconnecting" | Run, distance and ACSM calories |
| Renderer fails or is lost | WebGL2, then the simple view, with one sentence | Every metric and race rule |
| Course file missing or damaged | Simple view and "Try the course again" | The whole race |
| YouTube unreachable | One message in the music panel | Everything else |
| Storage full or blocked | One message, then export and try again at the end | The run, in memory |
| Unexpected error in a run | The run screen, or recovery after a reload | The saved draft, at most 5 seconds old |
| Device sleeps | "Paused when the device slept" | The run, held at the last heartbeat |

Expected failures are values, such as `ConnectResult` or `SaveResult`. Exceptions are only for
defects. Every message comes from `FailureText`, which states what happened, what still works and
what to do (L2-105).

## Security

- **Trust boundary.** Bluetooth frames, device names, pasted links, imported files, course files,
  the YouTube player and stored records are untrusted. A `domain` validator or decoder reads each
  one before any other code (L2-090).
- **Rendering.** Text reaches the page only through Angular interpolation. `innerHTML`,
  `bypassSecurityTrust…` and address building from raw text are lint errors.
- **Network.** The app calls its own origin. YouTube's addresses are added only after consent
  (L2-073, L2-088). The policy in [protect the browser](security/protect-the-browser/README.md)
  enforces it.
- **Bluetooth writes.** `FitProCommandGate` passes only listed frames to one characteristic. No
  firmware-update service is ever requested (L2-017).
- **Authentication and authorization** do not apply. No other person's data is reachable (L2-087).
- **Logs** stay on the device and hold no body, heart rate or device value (L2-091).

## Performance budgets

| Budget | Value | Design |
| --- | --- | --- |
| First screen, compressed | 250 kB of JavaScript and 250 kB of other files | [Load and respond fast](quality/load-and-respond-fast/README.md) |
| First view of the course | 8 MB, within 10 s at 25 Mbps | [Build and load the assets](course/build-and-load-the-assets/README.md) |
| All course and runner files | 30 MB | [Build and load the assets](course/build-and-load-the-assets/README.md) |
| Data before the first run | 39 MB | [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) |
| Response to a press | 200 ms | [Load and respond fast](quality/load-and-respond-fast/README.md) |
| Frame rate | 60 fps on the reference tablet | [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) |
| Memory growth in two hours | 50 MB | [Last a two-hour run](quality/last-a-two-hour-run/README.md) |

## Routes

| Path | Page | Loaded |
| --- | --- | --- |
| `/` | `HomePage`, with the first-run screen for a new runner | With the app |
| `/race` | `RaceSetupPage` | On demand |
| `/run` | `RunPage` | On demand, with the world module after it |
| `/results/:runId` | `ResultsPage` | On demand |
| `/progress`, `/history` | `ProgressPage`, `HistoryPage` | On demand |
| `/band`, `/music` | `BandPage`, `MusicPage` | On demand |
| `/settings`, `/settings/data` | `SettingsPage`, `DataPage` | On demand |
| `/help`, `/help/log`, `/privacy`, `/credits` | `HelpPage`, `LogPage`, `PrivacyPage`, `CreditsPage` | On demand |
| anything else | `NotFoundPage` | On demand |
