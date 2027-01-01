# Test strategy

Every feature has an `acceptance-tests.md` with one scenario for each acceptance criterion in
[`docs/specs/L2.md`](../specs/L2.md). This page holds what those scenarios share. The
[test rules](../../AGENTS.md#test-rules) are mandatory and override any other text. [Issue 002](../issues/002-first-running-slice.md)
lists the tests that exist. The other paths below are planned.

## Order of work (ATDD)

1. Take one criterion from the feature's `acceptance-tests.md`.
2. Write the test at the path given. Head the file with the requirement:

   ```ts
   // Acceptance Test
   // Traces to: L2-010
   // Description: Large buttons change the hand-set speed at once
   ```

3. Run it and read the failure. The missing behaviour shall be the cause. A setup error, a missing
   route mock or an unexpected pass is fixed before any production code.
4. Make the smallest change that passes. Rerun the test.
5. Refactor, then run the unit tests, the feature's spec, lint and the build.
6. Record the criterion, path, commands, failing and passing output, and regression result in the
   issue.

## Kinds of proof

| Kind | Runs | Used for |
| --- | --- | --- |
| Playwright | `npm run e2e` | Anything the runner sees or does |
| Unit test | `npm test` | Exact calculations, decoders, state machines, adapters over fakes |
| Build check | `npm run check` | Sizes, headers, imports, licences, repeatable builds, performance |
| Documented review | A dated entry in the named document | Judgement of looks, wording and accessibility |
| Hardware checklist | The owner, with `docs/hardware-checks.md` | The real band, a real tablet, or people |

A build check, review or hardware check is used only where the requirement's "Verify with" line names
it. That line is the reason a criterion has no browser test. Hardware checks stay "not verified" until
the owner reports a dated result. They never block a slice.

`npm run check` is an addition to the planned commands in [AGENTS.md](../../AGENTS.md#planned). The
change that adds it also updates that table.

## Browser test rules

- Playwright runs only the frontend: the built app behind the local static file server. No test
  starts or calls a backend.
- `page.route` answers every request that is not one of the app's own files. An unexpected request
  fails the test.
- The simulated band is the default. Tests of the real driver use `FakeBluetooth`, a stand-in for
  `navigator.bluetooth`. No test reaches Bluetooth hardware.
- Page objects hold locators and actions. Specs hold every assertion about a visible outcome.
- Locators use role, label or text first. `data-testid` is used only for the scene and maps.
- No fixed wait, skipped test, retry or weakened assertion is allowed. A web-first assertion or the
  test clock waits instead.
- Each feature covers success, failure and recovery, as [failure scenarios](#failure-scenarios) describes.

## Failure scenarios

A criterion says what shall work. A design also promises what happens when something breaks. Each
`acceptance-tests.md` therefore ends with "Failure and recovery". Its table lists every promise under "Failure
handling" in the feature's `README.md` and links to the scenarios that prove it, in this feature or another.

- A promise that no criterion covers in full has its own scenario, numbered F1, F2 and so on.
- It has the same parts as any other scenario, and always a recovery step: the cause is removed and the feature
  works again.
- Its "Traces to" line names the requirement it protects. Its proof is one that the requirement allows.
- It is written first and seen to fail, like a criterion. Its test names it:
  `// Traces to: L2-098, quality/fit-every-screen F1`.
- A new promise under "Failure handling" needs its row in the same change.

## Folders

```
frontend/
├── e2e/
│   ├── specs/<subsystem>/<feature>.spec.ts
│   ├── pages/            one page object for each route
│   ├── components/       objects shared by pages
│   ├── support/          fixtures, clock, mocks, stand-ins
│   └── data/             builders and saved files
├── projects/<library>/src/**/<name>.spec.ts
└── tools/checks/<name>.check.mjs
```

## Page objects

| Page object | Main actions |
| --- | --- |
| `HomePage` | `open()`, `start()`, `openRaceSetup()`, `raceLastRun()`, `goTo(place)` |
| `RaceSetupPage` | `chooseDistance()`, `chooseOpponents()`, `chooseLevel()`, `ghosts`, `start()` |
| `RunPage` | `pause()`, `resume()`, `end()`, `openDetails()`, `openField()`, `openMusic()`, `toggleFullScreen()` |
| `ResultsPage` | `raceThisRun()`, `runAgain()`, `matchConsole(distance)`, `metric(name)` |
| `ProgressPage`, `HistoryPage` | `showRange()`, `openTable()`, `openRun()`, `deleteRun()`, `undo()` |
| `BandPage` | `connect(kind)`, `disconnect()`, `forget()`, `startRecording()`, `saveRecording()` |
| `SettingsPage`, `DataPage` | `setUnits()`, `setMotion()`, `exportData()`, `importFile()`, `deleteAll()` |
| `HelpPage`, `LogPage`, `PrivacyPage`, `CreditsPage`, `NotFoundPage` | `open()` and links |

Shared component objects are `SafetyNotice`, `SpeedControl`, `InclineControl`, `Countdown`,
`MetricTile`, `Standings`, `CourseMap`, `MomentBanner`, `MessageArea`, `ConfirmDialog`, `UndoMessage`,
`MusicPanel`, `YouTubeFrame`, `PlaylistEditor`, `ProfileForm`, `WeightForm`, `GhostPicker`,
`ChartCard`, `SourceDetails` and `SimpleView`. `RunPage` holds the run-screen ones, so a spec never
repeats a locator.

```ts
export class SpeedControl {
  readonly root = this.page.getByRole('group', { name: 'Speed on your console' });
  readonly value = this.root.getByRole('status');
  constructor(private readonly page: Page) {}
  async step(label: '−0.5' | '−0.1' | '+0.1' | '+0.5') {
    await this.root.getByRole('button', { name: label }).click();
  }
  async preset(name: 'Walk' | 'Jog' | 'Run') {
    await this.root.getByRole('button', { name }).click();
  }
}
```

## Fixtures and mocks

`e2e/support/test.ts` extends Playwright's `test`. Every spec imports it.

A spec that causes a failure on purpose declares the console error or policy violation it expects. `app` lets only that
one through, and fails the test when it does not come.

| Fixture | What it does |
| --- | --- |
| `app` | Opens the app and builds the page objects. Fails the test on a page error, a console error, a policy violation or an unexpected request |
| `clock` | Wraps `page.clock`. `clock.run('00:05:00')` moves the app's time without waiting. Test hooks tick the heartbeat in step |
| `storedData` | Imports a builder's data through `localStore` before the app's own code runs |
| `courseFiles` | `page.route('**/course/**')` serves a small test course: a 400 m lap in two sections |
| `youtube` | Routes the player script and frame to `YouTubeStub` |
| `bluetooth` | Installs `FakeBluetooth`, or removes the interface, with `addInitScript` |
| `band` | Drives the simulated band: `dropOut()`, `reconnect()`, `loseContact()`, `battery(percent)` |
| `faults` | `storage(area, 'full' \| 'refused' \| 'unreadable')` makes that area of the store fail. `raise(part)` makes one part throw, such as `map` or `heartRateTile`. `clear()` ends both |
| `fullScreen` | Replaces `requestFullscreen()` with `addInitScript`: `refuse()` rejects as a browser does, `allow()` fills the screen, `remove()` takes the interface away |
| `network` | `offline()`, `online()` and named speed limits |

### Mocked responses

| Request | Mock with `page.route` |
| --- | --- |
| `**/course/manifest.json`, `**/course/*.glb` | Test course. Variants: 404, aborted, damaged, slow |
| `**/runners/*.glb` | Two small figures. Variants: 404 and aborted |
| `https://www.youtube.com/iframe_api` | `YouTubeStub` script that defines `YT.Player`. Variants: aborted and never answering |
| `https://www.youtube-nocookie.com/embed/**` | Plain page titled "YouTube stub" |
| `**/ngsw.json` | Second version, for update tests only |
| Any other origin | Aborted, and the test fails |

`YouTubeStub` records each command and raises state 0 to 5 or error 2, 5, 100, 101, 150 or 153 when a
spec asks. Service workers are blocked, except in the offline and update specs, where `page.route`
cannot see a worker's requests. Those specs use `context.route` and the local server's own variants.

### Test hooks

The `e2e` build configuration is the production build plus one file, `provide-test-hooks.ts`. It puts
the band's test controls, the heartbeat, the race seed and the faults on `window.teloRunTest`. A build check
fails if the published build contains that name. Size, speed and policy checks run on the published
build.

### Test data

Builders give plain, valid data and take overrides:

- `aProfile()` — 175 cm, 70 kg, metric units, no birth year or sex.
- `aRun()` — 5 km in 30:00 on 4 December 2026, steady pace, no band.
- `aRunWithPaces([10, 3], [12, 2])` — speed in km/h and minutes, for exact distances.
- `weights([80, 1], [79, 4], [78, 7])` — kilograms and day.
- `aPlaylist(n)` — `n` entries with valid 11-character identifiers.
- `aRace({ level: 'steady', field: 7, seed: 42 })` — repeatable field.

Test names and data hold no real person's details. Dates are fixed with `clock` at 10:00 UTC on
31 December 2026.

## Browsers and screens

| Project | Runs |
| --- | --- |
| `chromium` | Every spec, on the `e2e` build |
| `webkit`, `firefox` | Screens and hand-set runs, tagged `@any-browser` |
| `chromium-gpu` | Renderer specs with WebGPU turned on by launch flags |
| `published` | First-run, policy, offline and size specs on the published build |

The default viewport is 1194 × 834. Layout specs also use widths 320, 375, 576, 768, 992, 1200 and
1920, and the sizes 667 × 375 and 1920 × 1080.

## Unit tests

Vitest runs them. `domain` tests are tables of exact inputs and outputs. Tests of `infrastructure`
use hand-written fakes: `ManualClock`, `MemoryStore`, `FakeGattServer` and `FakeWakeLock`. No unit test
opens a database, a socket or a real timer. At least 90 % of branches are covered in metrics,
calories, decoders, pacing, ghosts, standings and imports (L2-109).

If a backend is ever added, its tests mock data access through the repository interfaces and use no
database of any kind (L2-087).

## Checks before a push

Lint, types, formatting, unit tests, build checks, end-to-end tests, the parity cases of every changed
screen and the production build all pass on the exact revision. Long checks — the real-time two-hour run, frame rates and the Blender rebuild
— run before a release and when their feature changes.
