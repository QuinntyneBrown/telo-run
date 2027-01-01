# Detailed designs

These designs say how Telo Run meets each requirement in [`docs/specs/`](../specs/L2.md). They are
written before the code. [Issue 002](../issues/002-first-running-slice.md) built the first parts. The
status of each requirement in [`docs/specs/L2.md`](../specs/L2.md) says what works.

Start with the shared pages:

- [Architecture](architecture.md) — parts, libraries, interfaces, stored data, failures and security.
- [Test strategy](test-strategy.md) — order of work, page objects, fixtures and mocked requests.
- [Dependencies](dependencies.md) — build order, packages, sources, decision records and open points.

Then open a feature. Its `README.md` gives the overview, building blocks, requirements and diagrams. Its
`acceptance-tests.md` quotes every acceptance criterion and gives one scenario for each. It then lists every promise under
"Failure handling", with the scenario that proves it.

## Features

### Journey

Opening the app, starting at once, and coming back.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Start from Home](journey/start-from-home/README.md) | `L2-001` `L2-002` | [10 scenarios and 2 failure scenarios](journey/start-from-home/acceptance-tests.md) |
| [Leave and return safely](journey/leave-and-return-safely/README.md) | `L2-003` | [3 scenarios and 2 failure scenarios](journey/leave-and-return-safely/acceptance-tests.md) |
| [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) | `L2-004` | [8 scenarios and 1 failure scenario](journey/meet-the-tenfold-measures/acceptance-tests.md) |

### Band

Heart rate, steps and calories over Bluetooth, real or simulated.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Connect a band](band/connect-a-band/README.md) | `L2-005` `L2-006` `L2-007` `L2-021` | [18 scenarios and 1 failure scenario](band/connect-a-band/acceptance-tests.md) |
| [Recover a dropped band](band/recover-a-dropped-band/README.md) | `L2-008` | [5 scenarios and 5 failure scenarios](band/recover-a-dropped-band/acceptance-tests.md) |
| [Record diagnostics](band/record-diagnostics/README.md) | `L2-009` | [5 scenarios and 2 failure scenarios](band/record-diagnostics/acceptance-tests.md) |
| [Read the FitPro band](band/read-the-fitpro-band/README.md) | `L2-017` `L2-019` `L2-020` | [14 scenarios and 2 failure scenarios](band/read-the-fitpro-band/acceptance-tests.md) |
| [Read heart rate](band/read-heart-rate/README.md) | `L2-018` `L2-022` `L2-023` | [11 scenarios and 1 failure scenario](band/read-heart-rate/acceptance-tests.md) |
| [Simulate a band](band/simulate-a-band/README.md) | `L2-024` `L2-025` | [10 scenarios](band/simulate-a-band/acceptance-tests.md) |

### Run

Speed, safety, the clock, and the life of a run.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Set speed and incline](run/set-speed-and-incline/README.md) | `L2-010` `L2-011` `L2-013` `L2-014` | [19 scenarios and 2 failure scenarios](run/set-speed-and-incline/acceptance-tests.md) |
| [Match the console's distance](run/match-the-console-distance/README.md) | `L2-012` | [5 scenarios and 2 failure scenarios](run/match-the-console-distance/acceptance-tests.md) |
| [Keep the runner safe](run/keep-the-runner-safe/README.md) | `L2-015` `L2-016` | [7 scenarios and 1 failure scenario](run/keep-the-runner-safe/acceptance-tests.md) |
| [Start, pause and end a run](run/start-pause-and-end/README.md) | `L2-032` `L2-033` `L2-034` | [13 scenarios](run/start-pause-and-end/acceptance-tests.md) |
| [Recover an interrupted run](run/recover-an-interrupted-run/README.md) | `L2-035` | [5 scenarios and 3 failure scenarios](run/recover-an-interrupted-run/acceptance-tests.md) |
| [Keep the run clock true](run/keep-the-run-clock-true/README.md) | `L2-094` `L2-095` | [7 scenarios and 2 failure scenarios](run/keep-the-run-clock-true/acceptance-tests.md) |

### Metrics

Live numbers, their sources, units and calories.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Show live metrics](metrics/show-live-metrics/README.md) | `L2-026` `L2-027` `L2-028` | [16 scenarios and 1 failure scenario](metrics/show-live-metrics/acceptance-tests.md) |
| [Estimate calories](metrics/estimate-calories/README.md) | `L2-029` `L2-030` `L2-031` | [15 scenarios and 2 failure scenarios](metrics/estimate-calories/acceptance-tests.md) |

### Racing

Fields, ghosts, places, moments and results.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Choose a race](racing/choose-a-race/README.md) | `L2-036` `L2-037` | [10 scenarios and 1 failure scenario](racing/choose-a-race/acceptance-tests.md) |
| [Race a simulated field](racing/race-a-simulated-field/README.md) | `L2-038` `L2-039` | [9 scenarios and 2 failure scenarios](racing/race-a-simulated-field/acceptance-tests.md) |
| [Race a ghost](racing/race-a-ghost/README.md) | `L2-040` `L2-041` `L2-042` | [14 scenarios and 1 failure scenario](racing/race-a-ghost/acceptance-tests.md) |
| [Show position and gaps](racing/show-position-and-gaps/README.md) | `L2-043` `L2-044` | [9 scenarios and 3 failure scenarios](racing/show-position-and-gaps/acceptance-tests.md) |
| [Build the race moments](racing/build-the-race-moments/README.md) | `L2-045` `L2-046` `L2-047` | [12 scenarios and 1 failure scenario](racing/build-the-race-moments/acceptance-tests.md) |
| [Show results](racing/show-results/README.md) | `L2-048` | [5 scenarios and 2 failure scenarios](racing/show-results/acceptance-tests.md) |

### Course

The one real place: evidence, data, look, figures, files and frame rate.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | `L2-049` `L2-050` `L2-051` | [14 scenarios and 1 failure scenario](course/choose-and-evidence-the-course/acceptance-tests.md) |
| [Build the course data](course/build-the-course-data/README.md) | `L2-052` `L2-053` | [10 scenarios and 2 failure scenarios](course/build-the-course-data/acceptance-tests.md) |
| [Draw the place](course/draw-the-place/README.md) | `L2-054` `L2-055` `L2-056` `L2-057` `L2-058` `L2-113` | [26 scenarios and 2 failure scenarios](course/draw-the-place/acceptance-tests.md) |
| [Move the camera](course/move-the-camera/README.md) | `L2-059` | [7 scenarios and 2 failure scenarios](course/move-the-camera/acceptance-tests.md) |
| [Animate the runners](course/animate-the-runners/README.md) | `L2-060` `L2-061` `L2-062` | [22 scenarios and 3 failure scenarios](course/animate-the-runners/acceptance-tests.md) |
| [Build and load the assets](course/build-and-load-the-assets/README.md) | `L2-063` `L2-064` | [8 scenarios and 1 failure scenario](course/build-and-load-the-assets/acceptance-tests.md) |
| [Render and fall back](course/render-and-fall-back/README.md) | `L2-065` `L2-066` | [7 scenarios and 2 failure scenarios](course/render-and-fall-back/acceptance-tests.md) |
| [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) | `L2-067` | [7 scenarios and 2 failure scenarios](course/hold-60-frames-a-second/acceptance-tests.md) |

### Music

YouTube, within its terms.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Play music in a run](music/play-music-in-a-run/README.md) | `L2-068` `L2-071` | [13 scenarios](music/play-music-in-a-run/acceptance-tests.md) |
| [Manage the playlist](music/manage-the-playlist/README.md) | `L2-069` `L2-070` | [12 scenarios and 2 failure scenarios](music/manage-the-playlist/acceptance-tests.md) |
| [Handle YouTube's limits](music/handle-youtubes-limits/README.md) | `L2-072` `L2-073` | [11 scenarios](music/handle-youtubes-limits/acceptance-tests.md) |

### Progress

Body, history and charts.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Keep height and weight](progress/keep-height-and-weight/README.md) | `L2-074` `L2-075` | [11 scenarios and 1 failure scenario](progress/keep-height-and-weight/acceptance-tests.md) |
| [Follow weight over time](progress/follow-weight/README.md) | `L2-076` `L2-077` | [9 scenarios](progress/follow-weight/acceptance-tests.md) |
| [Review run history](progress/review-run-history/README.md) | `L2-078` `L2-080` | [9 scenarios and 1 failure scenario](progress/review-run-history/acceptance-tests.md) |
| [Chart progress](progress/chart-progress/README.md) | `L2-079` `L2-081` | [11 scenarios and 1 failure scenario](progress/chart-progress/acceptance-tests.md) |

### Data

Storage on the device, export, import and delete.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Store on the device](data/store-on-the-device/README.md) | `L2-082` `L2-086` | [8 scenarios and 2 failure scenarios](data/store-on-the-device/acceptance-tests.md) |
| [Export and import](data/export-and-import/README.md) | `L2-083` `L2-084` | [11 scenarios and 1 failure scenario](data/export-and-import/acceptance-tests.md) |
| [Delete all data](data/delete-all-data/README.md) | `L2-085` | [4 scenarios and 1 failure scenario](data/delete-all-data/acceptance-tests.md) |

### Security

Privacy, browser protections and untrusted input.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Keep data private](security/keep-data-private/README.md) | `L2-087` `L2-088` `L2-091` | [9 scenarios and 2 failure scenarios](security/keep-data-private/acceptance-tests.md) |
| [Protect the browser](security/protect-the-browser/README.md) | `L2-089` `L2-090` | [8 scenarios and 1 failure scenario](security/protect-the-browser/acceptance-tests.md) |

### Quality

Speed, long runs, offline use, screens, accessibility and failures.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Load and respond fast](quality/load-and-respond-fast/README.md) | `L2-092` | [4 scenarios and 1 failure scenario](quality/load-and-respond-fast/acceptance-tests.md) |
| [Last a two-hour run](quality/last-a-two-hour-run/README.md) | `L2-093` | [5 scenarios and 1 failure scenario](quality/last-a-two-hour-run/acceptance-tests.md) |
| [Work offline and update](quality/work-offline-and-update/README.md) | `L2-096` `L2-097` | [8 scenarios and 2 failure scenarios](quality/work-offline-and-update/acceptance-tests.md) |
| [Fit every screen](quality/fit-every-screen/README.md) | `L2-098` `L2-099` `L2-100` `L2-112` `L2-114` | [28 scenarios and 2 failure scenarios](quality/fit-every-screen/acceptance-tests.md) |
| [Include every runner](quality/include-every-runner/README.md) | `L2-101` `L2-102` `L2-103` `L2-104` | [19 scenarios and 2 failure scenarios](quality/include-every-runner/acceptance-tests.md) |
| [Explain and contain failures](quality/explain-and-contain-failures/README.md) | `L2-105` `L2-106` | [8 scenarios and 1 failure scenario](quality/explain-and-contain-failures/acceptance-tests.md) |

### Platform

Workspace, tests and hardware checks.

| Feature | Requirements | Tests |
| --- | --- | --- |
| [Structure the workspace](platform/structure-the-workspace/README.md) | `L2-107` `L2-108` | [8 scenarios and 3 failure scenarios](platform/structure-the-workspace/acceptance-tests.md) |
| [Test without hardware](platform/test-without-hardware/README.md) | `L2-109` | [5 scenarios and 2 failure scenarios](platform/test-without-hardware/acceptance-tests.md) |
| [Track hardware checks](platform/track-hardware-checks/README.md) | `L2-110` `L2-111` | [7 scenarios and 3 failure scenarios](platform/track-hardware-checks/acceptance-tests.md) |

## Coverage of L2 requirements

Each L2 requirement belongs to one design. "Proof" lists the kinds of test its scenarios use.

| L2 | Requirement | L1 | Design | Scenarios | Proof |
| --- | --- | --- | --- | --- | --- |
| [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost) | First run to results to ghost | L1-001 | [Start from Home](journey/start-from-home/README.md) | [5](journey/start-from-home/acceptance-tests.md#l2-001-first-run-to-results-to-ghost) | Playwright |
| [L2-002](../specs/L2.md#l2-002-home-and-repeat-runs) | Home and repeat runs | L1-001 | [Start from Home](journey/start-from-home/README.md) | [5](journey/start-from-home/acceptance-tests.md#l2-002-home-and-repeat-runs) | Playwright |
| [L2-003](../specs/L2.md#l2-003-leaving-and-returning-during-a-run) | Leaving and returning during a run | L1-001 | [Leave and return safely](journey/leave-and-return-safely/README.md) | [3](journey/leave-and-return-safely/acceptance-tests.md#l2-003-leaving-and-returning-during-a-run) | Playwright |
| [L2-004](../specs/L2.md#l2-004-quicker-and-clearer-than-the-nearest-app) | Quicker and clearer than the nearest app | L1-001 | [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) | [8](journey/meet-the-tenfold-measures/acceptance-tests.md#l2-004-quicker-and-clearer-than-the-nearest-app) | Playwright, Build check, Review |
| [L2-005](../specs/L2.md#l2-005-browser-support-explained) | Browser support explained | L1-002 | [Connect a band](band/connect-a-band/README.md) | [5](band/connect-a-band/acceptance-tests.md#l2-005-browser-support-explained) | Playwright |
| [L2-006](../specs/L2.md#l2-006-finding-and-connecting-a-device) | Finding and connecting a device | L1-002 | [Connect a band](band/connect-a-band/README.md) | [7](band/connect-a-band/acceptance-tests.md#l2-006-finding-and-connecting-a-device) | Playwright, Unit, Hardware |
| [L2-007](../specs/L2.md#l2-007-remembered-devices) | Remembered devices | L1-002 | [Connect a band](band/connect-a-band/README.md) | [3](band/connect-a-band/acceptance-tests.md#l2-007-remembered-devices) | Playwright, Unit |
| [L2-008](../specs/L2.md#l2-008-dropped-connections) | Dropped connections | L1-002 | [Recover a dropped band](band/recover-a-dropped-band/README.md) | [5](band/recover-a-dropped-band/acceptance-tests.md#l2-008-dropped-connections) | Playwright, Unit, Hardware |
| [L2-009](../specs/L2.md#l2-009-diagnostic-recording) | Diagnostic recording | L1-002 | [Record diagnostics](band/record-diagnostics/README.md) | [5](band/record-diagnostics/acceptance-tests.md#l2-009-diagnostic-recording) | Playwright, Unit, Hardware |
| [L2-010](../specs/L2.md#l2-010-setting-the-console-speed-by-hand) | Setting the console speed by hand | L1-003 | [Set speed and incline](run/set-speed-and-incline/README.md) | [8](run/set-speed-and-incline/acceptance-tests.md#l2-010-setting-the-console-speed-by-hand) | Playwright, Unit |
| [L2-011](../specs/L2.md#l2-011-pace-and-distance-from-the-set-speed) | Pace and distance from the set speed | L1-003 | [Set speed and incline](run/set-speed-and-incline/README.md) | [5](run/set-speed-and-incline/acceptance-tests.md#l2-011-pace-and-distance-from-the-set-speed) | Playwright, Unit |
| [L2-012](../specs/L2.md#l2-012-matching-the-consoles-distance) | Matching the console's distance | L1-003 | [Match the console's distance](run/match-the-console-distance/README.md) | [5](run/match-the-console-distance/acceptance-tests.md#l2-012-matching-the-consoles-distance) | Playwright, Unit |
| [L2-013](../specs/L2.md#l2-013-setting-the-incline-by-hand) | Setting the incline by hand | L1-003 | [Set speed and incline](run/set-speed-and-incline/README.md) | [3](run/set-speed-and-incline/acceptance-tests.md#l2-013-setting-the-incline-by-hand) | Playwright, Unit |
| [L2-014](../specs/L2.md#l2-014-running-without-a-band) | Running without a band | L1-003 | [Set speed and incline](run/set-speed-and-incline/README.md) | [3](run/set-speed-and-incline/acceptance-tests.md#l2-014-running-without-a-band) | Playwright |
| [L2-015](../specs/L2.md#l2-015-the-console-and-safety-key-always-win) | The console and safety key always win | L1-004 | [Keep the runner safe](run/keep-the-runner-safe/README.md) | [3](run/keep-the-runner-safe/acceptance-tests.md#l2-015-the-console-and-safety-key-always-win) | Playwright, Review |
| [L2-016](../specs/L2.md#l2-016-no-treadmill-connection-or-control) | No treadmill connection or control | L1-004 | [Keep the runner safe](run/keep-the-runner-safe/README.md) | [4](run/keep-the-runner-safe/acceptance-tests.md#l2-016-no-treadmill-connection-or-control) | Playwright, Unit, Build check |
| [L2-017](../specs/L2.md#l2-017-only-known-commands-reach-the-band) | Only known commands reach the band | L1-004 | [Read the FitPro band](band/read-the-fitpro-band/README.md) | [3](band/read-the-fitpro-band/acceptance-tests.md#l2-017-only-known-commands-reach-the-band) | Unit, Build check |
| [L2-018](../specs/L2.md#l2-018-standard-heart-rate-monitors) | Standard heart rate monitors | L1-005 | [Read heart rate](band/read-heart-rate/README.md) | [4](band/read-heart-rate/acceptance-tests.md#l2-018-standard-heart-rate-monitors) | Unit, Hardware |
| [L2-019](../specs/L2.md#l2-019-one-band-interface-two-implementations) | One band interface, two implementations | L1-005 | [Read the FitPro band](band/read-the-fitpro-band/README.md) | [3](band/read-the-fitpro-band/acceptance-tests.md#l2-019-one-band-interface-two-implementations) | Unit, Build check |
| [L2-020](../specs/L2.md#l2-020-fitpro-band-driver) | FitPro band driver | L1-005 | [Read the FitPro band](band/read-the-fitpro-band/README.md) | [8](band/read-the-fitpro-band/acceptance-tests.md#l2-020-fitpro-band-driver) | Playwright, Unit, Hardware |
| [L2-021](../specs/L2.md#l2-021-help-connecting-the-band) | Help connecting the band | L1-005 | [Connect a band](band/connect-a-band/README.md) | [3](band/connect-a-band/acceptance-tests.md#l2-021-help-connecting-the-band) | Playwright, Hardware |
| [L2-022](../specs/L2.md#l2-022-valid-and-stale-heart-rate) | Valid and stale heart rate | L1-005 | [Read heart rate](band/read-heart-rate/README.md) | [4](band/read-heart-rate/acceptance-tests.md#l2-022-valid-and-stale-heart-rate) | Playwright, Unit |
| [L2-023](../specs/L2.md#l2-023-band-battery) | Band battery | L1-005 | [Read heart rate](band/read-heart-rate/README.md) | [3](band/read-heart-rate/acceptance-tests.md#l2-023-band-battery) | Playwright, Unit |
| [L2-024](../specs/L2.md#l2-024-simulated-band) | Simulated band | L1-006 | [Simulate a band](band/simulate-a-band/README.md) | [6](band/simulate-a-band/acceptance-tests.md#l2-024-simulated-band) | Playwright, Unit |
| [L2-025](../specs/L2.md#l2-025-simulated-data-is-labelled) | Simulated data is labelled | L1-006 | [Simulate a band](band/simulate-a-band/README.md) | [4](band/simulate-a-band/acceptance-tests.md#l2-025-simulated-data-is-labelled) | Playwright |
| [L2-026](../specs/L2.md#l2-026-live-metrics) | Live metrics | L1-007 | [Show live metrics](metrics/show-live-metrics/README.md) | [7](metrics/show-live-metrics/acceptance-tests.md#l2-026-live-metrics) | Playwright, Unit |
| [L2-027](../specs/L2.md#l2-027-the-source-of-every-metric) | The source of every metric | L1-007 | [Show live metrics](metrics/show-live-metrics/README.md) | [5](metrics/show-live-metrics/acceptance-tests.md#l2-027-the-source-of-every-metric) | Playwright, Unit |
| [L2-028](../specs/L2.md#l2-028-units) | Units | L1-007 | [Show live metrics](metrics/show-live-metrics/README.md) | [4](metrics/show-live-metrics/acceptance-tests.md#l2-028-units) | Playwright, Unit |
| [L2-029](../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) | Calories from speed, incline and weight | L1-008 | [Estimate calories](metrics/estimate-calories/README.md) | [6](metrics/estimate-calories/acceptance-tests.md#l2-029-calories-from-speed-incline-and-weight) | Playwright, Unit |
| [L2-030](../specs/L2.md#l2-030-calories-from-a-real-heart-rate) | Calories from a real heart rate | L1-008 | [Estimate calories](metrics/estimate-calories/README.md) | [5](metrics/estimate-calories/acceptance-tests.md#l2-030-calories-from-a-real-heart-rate) | Unit |
| [L2-031](../specs/L2.md#l2-031-calories-shown-as-an-estimate) | Calories shown as an estimate | L1-008 | [Estimate calories](metrics/estimate-calories/README.md) | [4](metrics/estimate-calories/acceptance-tests.md#l2-031-calories-shown-as-an-estimate) | Playwright, Review |
| [L2-032](../specs/L2.md#l2-032-starting-a-run) | Starting a run | L1-009 | [Start, pause and end a run](run/start-pause-and-end/README.md) | [4](run/start-pause-and-end/acceptance-tests.md#l2-032-starting-a-run) | Playwright, Unit |
| [L2-033](../specs/L2.md#l2-033-pausing-and-resuming) | Pausing and resuming | L1-009 | [Start, pause and end a run](run/start-pause-and-end/README.md) | [5](run/start-pause-and-end/acceptance-tests.md#l2-033-pausing-and-resuming) | Playwright, Unit |
| [L2-034](../specs/L2.md#l2-034-ending-a-run) | Ending a run | L1-009 | [Start, pause and end a run](run/start-pause-and-end/README.md) | [4](run/start-pause-and-end/acceptance-tests.md#l2-034-ending-a-run) | Playwright, Unit |
| [L2-035](../specs/L2.md#l2-035-recovering-an-interrupted-run) | Recovering an interrupted run | L1-009 | [Recover an interrupted run](run/recover-an-interrupted-run/README.md) | [5](run/recover-an-interrupted-run/acceptance-tests.md#l2-035-recovering-an-interrupted-run) | Playwright, Unit |
| [L2-036](../specs/L2.md#l2-036-choosing-a-run) | Choosing a run | L1-010 | [Choose a race](racing/choose-a-race/README.md) | [6](racing/choose-a-race/acceptance-tests.md#l2-036-choosing-a-run) | Playwright |
| [L2-037](../specs/L2.md#l2-037-levels-of-the-field) | Levels of the field | L1-010 | [Choose a race](racing/choose-a-race/README.md) | [4](racing/choose-a-race/acceptance-tests.md#l2-037-levels-of-the-field) | Playwright, Unit |
| [L2-038](../specs/L2.md#l2-038-believable-pacing) | Believable pacing | L1-010 | [Race a simulated field](racing/race-a-simulated-field/README.md) | [6](racing/race-a-simulated-field/acceptance-tests.md#l2-038-believable-pacing) | Unit |
| [L2-039](../specs/L2.md#l2-039-telling-the-field-apart) | Telling the field apart | L1-010 | [Race a simulated field](racing/race-a-simulated-field/README.md) | [3](racing/race-a-simulated-field/acceptance-tests.md#l2-039-telling-the-field-apart) | Playwright |
| [L2-040](../specs/L2.md#l2-040-recording-a-run-to-race-later) | Recording a run to race later | L1-011 | [Race a ghost](racing/race-a-ghost/README.md) | [3](racing/race-a-ghost/acceptance-tests.md#l2-040-recording-a-run-to-race-later) | Playwright, Unit |
| [L2-041](../specs/L2.md#l2-041-choosing-ghosts) | Choosing ghosts | L1-011 | [Race a ghost](racing/race-a-ghost/README.md) | [5](racing/race-a-ghost/acceptance-tests.md#l2-041-choosing-ghosts) | Playwright |
| [L2-042](../specs/L2.md#l2-042-replaying-the-recorded-pace) | Replaying the recorded pace | L1-011 | [Race a ghost](racing/race-a-ghost/README.md) | [6](racing/race-a-ghost/acceptance-tests.md#l2-042-replaying-the-recorded-pace) | Playwright, Unit |
| [L2-043](../specs/L2.md#l2-043-position-and-gaps) | Position and gaps | L1-012 | [Show position and gaps](racing/show-position-and-gaps/README.md) | [6](racing/show-position-and-gaps/acceptance-tests.md#l2-043-position-and-gaps) | Playwright, Unit |
| [L2-044](../specs/L2.md#l2-044-where-everyone-is) | Where everyone is | L1-012 | [Show position and gaps](racing/show-position-and-gaps/README.md) | [3](racing/show-position-and-gaps/acceptance-tests.md#l2-044-where-everyone-is) | Playwright |
| [L2-045](../specs/L2.md#l2-045-moments-of-tension) | Moments of tension | L1-012 | [Build the race moments](racing/build-the-race-moments/README.md) | [6](racing/build-the-race-moments/acceptance-tests.md#l2-045-moments-of-tension) | Playwright |
| [L2-046](../specs/L2.md#l2-046-race-start) | Race start | L1-012 | [Build the race moments](racing/build-the-race-moments/README.md) | [2](racing/build-the-race-moments/acceptance-tests.md#l2-046-race-start) | Playwright |
| [L2-047](../specs/L2.md#l2-047-race-finish) | Race finish | L1-012 | [Build the race moments](racing/build-the-race-moments/README.md) | [4](racing/build-the-race-moments/acceptance-tests.md#l2-047-race-finish) | Playwright, Unit |
| [L2-048](../specs/L2.md#l2-048-results) | Results | L1-012 | [Show results](racing/show-results/README.md) | [5](racing/show-results/acceptance-tests.md#l2-048-results) | Playwright |
| [L2-049](../specs/L2.md#l2-049-choosing-the-course-by-research) | Choosing the course by research | L1-013 | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | [6](course/choose-and-evidence-the-course/acceptance-tests.md#l2-049-choosing-the-course-by-research) | Build check, Review |
| [L2-050](../specs/L2.md#l2-050-the-reference-set) | The reference set | L1-013 | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | [4](course/choose-and-evidence-the-course/acceptance-tests.md#l2-050-the-reference-set) | Build check, Review |
| [L2-051](../specs/L2.md#l2-051-sources-and-licences) | Sources and licences | L1-013 | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | [4](course/choose-and-evidence-the-course/acceptance-tests.md#l2-051-sources-and-licences) | Build check |
| [L2-052](../specs/L2.md#l2-052-real-route-and-elevation) | Real route and elevation | L1-013 | [Build the course data](course/build-the-course-data/README.md) | [5](course/build-the-course-data/acceptance-tests.md#l2-052-real-route-and-elevation) | Unit, Build check, Review |
| [L2-053](../specs/L2.md#l2-053-course-data-and-laps) | Course data and laps | L1-013 | [Build the course data](course/build-the-course-data/README.md) | [5](course/build-the-course-data/acceptance-tests.md#l2-053-course-data-and-laps) | Playwright, Unit |
| [L2-054](../specs/L2.md#l2-054-better-than-the-reference-course) | Better than the reference course | L1-014 | [Draw the place](course/draw-the-place/README.md) | [5](course/draw-the-place/acceptance-tests.md#l2-054-better-than-the-reference-course) | Build check, Review |
| [L2-055](../specs/L2.md#l2-055-light-and-atmosphere) | Light and atmosphere | L1-014 | [Draw the place](course/draw-the-place/README.md) | [4](course/draw-the-place/acceptance-tests.md#l2-055-light-and-atmosphere) | Unit, Review |
| [L2-056](../specs/L2.md#l2-056-water) | Water | L1-014 | [Draw the place](course/draw-the-place/README.md) | [3](course/draw-the-place/acceptance-tests.md#l2-056-water) | Review |
| [L2-057](../specs/L2.md#l2-057-vegetation-and-ground) | Vegetation and ground | L1-014 | [Draw the place](course/draw-the-place/README.md) | [4](course/draw-the-place/acceptance-tests.md#l2-057-vegetation-and-ground) | Build check, Review |
| [L2-058](../specs/L2.md#l2-058-landmarks-distance-and-life) | Landmarks, distance and life | L1-014 | [Draw the place](course/draw-the-place/README.md) | [4](course/draw-the-place/acceptance-tests.md#l2-058-landmarks-distance-and-life) | Build check, Review |
| [L2-059](../specs/L2.md#l2-059-cinematic-camera) | Cinematic camera | L1-014 | [Move the camera](course/move-the-camera/README.md) | [7](course/move-the-camera/acceptance-tests.md#l2-059-cinematic-camera) | Playwright, Unit, Review |
| [L2-060](../specs/L2.md#l2-060-runner-figures) | Runner figures | L1-015 | [Animate the runners](course/animate-the-runners/README.md) | [11](course/animate-the-runners/acceptance-tests.md#l2-060-runner-figures) | Build check, Playwright, Review |
| [L2-061](../specs/L2.md#l2-061-walking-jogging-running-and-sprinting) | Walking, jogging, running and sprinting | L1-015 | [Animate the runners](course/animate-the-runners/README.md) | [6](course/animate-the-runners/acceptance-tests.md#l2-061-walking-jogging-running-and-sprinting) | Unit, Build check, Review |
| [L2-062](../specs/L2.md#l2-062-a-varied-field) | A varied field | L1-015 | [Animate the runners](course/animate-the-runners/README.md) | [5](course/animate-the-runners/acceptance-tests.md#l2-062-a-varied-field) | Unit, Review |
| [L2-063](../specs/L2.md#l2-063-repeatable-asset-builds) | Repeatable asset builds | L1-016 | [Build and load the assets](course/build-and-load-the-assets/README.md) | [4](course/build-and-load-the-assets/acceptance-tests.md#l2-063-repeatable-asset-builds) | Build check |
| [L2-064](../specs/L2.md#l2-064-compact-lazy-files) | Compact, lazy files | L1-016 | [Build and load the assets](course/build-and-load-the-assets/README.md) | [4](course/build-and-load-the-assets/acceptance-tests.md#l2-064-compact-lazy-files) | Playwright, Build check |
| [L2-065](../specs/L2.md#l2-065-webgpu-with-webgl2-fallback) | WebGPU with WebGL2 fallback | L1-016 | [Render and fall back](course/render-and-fall-back/README.md) | [4](course/render-and-fall-back/acceptance-tests.md#l2-065-webgpu-with-webgl2-fallback) | Playwright, Unit |
| [L2-066](../specs/L2.md#l2-066-simple-view-without-3d) | Simple view without 3D | L1-016 | [Render and fall back](course/render-and-fall-back/README.md) | [3](course/render-and-fall-back/acceptance-tests.md#l2-066-simple-view-without-3d) | Playwright |
| [L2-067](../specs/L2.md#l2-067-60-fps-with-quality-tiers) | 60 fps with quality tiers | L1-016 | [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) | [7](course/hold-60-frames-a-second/acceptance-tests.md#l2-067-60-fps-with-quality-tiers) | Unit, Build check, Hardware |
| [L2-068](../specs/L2.md#l2-068-video-audio-or-none) | Video, audio or none | L1-017 | [Play music in a run](music/play-music-in-a-run/README.md) | [7](music/play-music-in-a-run/acceptance-tests.md#l2-068-video-audio-or-none) | Playwright |
| [L2-069](../specs/L2.md#l2-069-managing-the-playlist) | Managing the playlist | L1-017 | [Manage the playlist](music/manage-the-playlist/README.md) | [7](music/manage-the-playlist/acceptance-tests.md#l2-069-managing-the-playlist) | Playwright, Unit |
| [L2-070](../specs/L2.md#l2-070-accepting-youtube-links) | Accepting YouTube links | L1-017 | [Manage the playlist](music/manage-the-playlist/README.md) | [5](music/manage-the-playlist/acceptance-tests.md#l2-070-accepting-youtube-links) | Playwright, Unit |
| [L2-071](../specs/L2.md#l2-071-music-within-one-or-two-taps) | Music within one or two taps | L1-017 | [Play music in a run](music/play-music-in-a-run/README.md) | [6](music/play-music-in-a-run/acceptance-tests.md#l2-071-music-within-one-or-two-taps) | Playwright |
| [L2-072](../specs/L2.md#l2-072-when-youtube-cannot-play) | When YouTube cannot play | L1-017 | [Handle YouTube's limits](music/handle-youtubes-limits/README.md) | [6](music/handle-youtubes-limits/acceptance-tests.md#l2-072-when-youtube-cannot-play) | Playwright |
| [L2-073](../specs/L2.md#l2-073-youtubes-terms) | YouTube's terms | L1-017 | [Handle YouTube's limits](music/handle-youtubes-limits/README.md) | [5](music/handle-youtubes-limits/acceptance-tests.md#l2-073-youtubes-terms) | Playwright, Review |
| [L2-074](../specs/L2.md#l2-074-height-and-weight-on-first-use) | Height and weight on first use | L1-018 | [Keep height and weight](progress/keep-height-and-weight/README.md) | [6](progress/keep-height-and-weight/acceptance-tests.md#l2-074-height-and-weight-on-first-use) | Playwright |
| [L2-075](../specs/L2.md#l2-075-weight-over-time) | Weight over time | L1-018 | [Keep height and weight](progress/keep-height-and-weight/README.md) | [5](progress/keep-height-and-weight/acceptance-tests.md#l2-075-weight-over-time) | Playwright, Unit |
| [L2-076](../specs/L2.md#l2-076-goal-trend-and-total-change) | Goal, trend and total change | L1-018 | [Follow weight over time](progress/follow-weight/README.md) | [5](progress/follow-weight/acceptance-tests.md#l2-076-goal-trend-and-total-change) | Playwright, Unit |
| [L2-077](../specs/L2.md#l2-077-kind-words-no-medical-claims) | Kind words, no medical claims | L1-018 | [Follow weight over time](progress/follow-weight/README.md) | [4](progress/follow-weight/acceptance-tests.md#l2-077-kind-words-no-medical-claims) | Playwright, Review |
| [L2-078](../specs/L2.md#l2-078-run-history) | Run history | L1-019 | [Review run history](progress/review-run-history/README.md) | [5](progress/review-run-history/acceptance-tests.md#l2-078-run-history) | Playwright, Unit |
| [L2-079](../specs/L2.md#l2-079-performance-over-time) | Performance over time | L1-019 | [Chart progress](progress/chart-progress/README.md) | [7](progress/chart-progress/acceptance-tests.md#l2-079-performance-over-time) | Playwright, Unit |
| [L2-080](../specs/L2.md#l2-080-best-efforts-and-race-results) | Best efforts and race results | L1-019 | [Review run history](progress/review-run-history/README.md) | [4](progress/review-run-history/acceptance-tests.md#l2-080-best-efforts-and-race-results) | Playwright, Unit |
| [L2-081](../specs/L2.md#l2-081-charts-everyone-can-read) | Charts everyone can read | L1-019 | [Chart progress](progress/chart-progress/README.md) | [4](progress/chart-progress/acceptance-tests.md#l2-081-charts-everyone-can-read) | Playwright |
| [L2-082](../specs/L2.md#l2-082-stored-on-the-device) | Stored on the device | L1-020 | [Store on the device](data/store-on-the-device/README.md) | [5](data/store-on-the-device/acceptance-tests.md#l2-082-stored-on-the-device) | Playwright, Unit |
| [L2-083](../specs/L2.md#l2-083-export) | Export | L1-020 | [Export and import](data/export-and-import/README.md) | [5](data/export-and-import/acceptance-tests.md#l2-083-export) | Playwright, Unit |
| [L2-084](../specs/L2.md#l2-084-import) | Import | L1-020 | [Export and import](data/export-and-import/README.md) | [6](data/export-and-import/acceptance-tests.md#l2-084-import) | Playwright, Unit |
| [L2-085](../specs/L2.md#l2-085-delete) | Delete | L1-020 | [Delete all data](data/delete-all-data/README.md) | [4](data/delete-all-data/acceptance-tests.md#l2-085-delete) | Playwright |
| [L2-086](../specs/L2.md#l2-086-when-storage-is-full) | When storage is full | L1-020 | [Store on the device](data/store-on-the-device/README.md) | [3](data/store-on-the-device/acceptance-tests.md#l2-086-when-storage-is-full) | Playwright, Unit |
| [L2-087](../specs/L2.md#l2-087-no-account-and-no-backend) | No account and no backend | L1-021 | [Keep data private](security/keep-data-private/README.md) | [3](security/keep-data-private/acceptance-tests.md#l2-087-no-account-and-no-backend) | Playwright, Build check |
| [L2-088](../specs/L2.md#l2-088-no-analytics-no-other-parties) | No analytics, no other parties | L1-021 | [Keep data private](security/keep-data-private/README.md) | [3](security/keep-data-private/acceptance-tests.md#l2-088-no-analytics-no-other-parties) | Playwright, Build check |
| [L2-089](../specs/L2.md#l2-089-browser-protections) | Browser protections | L1-021 | [Protect the browser](security/protect-the-browser/README.md) | [4](security/protect-the-browser/acceptance-tests.md#l2-089-browser-protections) | Playwright, Build check |
| [L2-090](../specs/L2.md#l2-090-untrusted-input) | Untrusted input | L1-021 | [Protect the browser](security/protect-the-browser/README.md) | [4](security/protect-the-browser/acceptance-tests.md#l2-090-untrusted-input) | Playwright, Unit |
| [L2-091](../specs/L2.md#l2-091-privacy-page-and-logs) | Privacy page and logs | L1-021 | [Keep data private](security/keep-data-private/README.md) | [3](security/keep-data-private/acceptance-tests.md#l2-091-privacy-page-and-logs) | Playwright, Review |
| [L2-092](../specs/L2.md#l2-092-loading-and-response) | Loading and response | L1-022 | [Load and respond fast](quality/load-and-respond-fast/README.md) | [4](quality/load-and-respond-fast/acceptance-tests.md#l2-092-loading-and-response) | Playwright, Build check |
| [L2-093](../specs/L2.md#l2-093-a-two-hour-run) | A two-hour run | L1-022 | [Last a two-hour run](quality/last-a-two-hour-run/README.md) | [5](quality/last-a-two-hour-run/acceptance-tests.md#l2-093-a-two-hour-run) | Playwright, Build check |
| [L2-094](../specs/L2.md#l2-094-accurate-time) | Accurate time | L1-022 | [Keep the run clock true](run/keep-the-run-clock-true/README.md) | [4](run/keep-the-run-clock-true/acceptance-tests.md#l2-094-accurate-time) | Playwright, Unit |
| [L2-095](../specs/L2.md#l2-095-screen-stays-on) | Screen stays on | L1-022 | [Keep the run clock true](run/keep-the-run-clock-true/README.md) | [3](run/keep-the-run-clock-true/acceptance-tests.md#l2-095-screen-stays-on) | Playwright, Unit, Hardware |
| [L2-096](../specs/L2.md#l2-096-offline-after-the-first-load) | Offline after the first load | L1-023 | [Work offline and update](quality/work-offline-and-update/README.md) | [5](quality/work-offline-and-update/acceptance-tests.md#l2-096-offline-after-the-first-load) | Playwright, Build check |
| [L2-097](../specs/L2.md#l2-097-app-updates) | App updates | L1-023 | [Work offline and update](quality/work-offline-and-update/README.md) | [3](quality/work-offline-and-update/acceptance-tests.md#l2-097-app-updates) | Playwright |
| [L2-098](../specs/L2.md#l2-098-layout-at-every-width) | Layout at every width | L1-024 | [Fit every screen](quality/fit-every-screen/README.md) | [5](quality/fit-every-screen/acceptance-tests.md#l2-098-layout-at-every-width) | Playwright |
| [L2-099](../specs/L2.md#l2-099-readable-and-usable-at-running-pace) | Readable and usable at running pace | L1-024 | [Fit every screen](quality/fit-every-screen/README.md) | [7](quality/fit-every-screen/acceptance-tests.md#l2-099-readable-and-usable-at-running-pace) | Playwright, Review, Hardware |
| [L2-100](../specs/L2.md#l2-100-touch-and-keyboard) | Touch and keyboard | L1-024 | [Fit every screen](quality/fit-every-screen/README.md) | [5](quality/fit-every-screen/acceptance-tests.md#l2-100-touch-and-keyboard) | Playwright |
| [L2-101](../specs/L2.md#l2-101-wcag-22-aa) | WCAG 2.2 AA | L1-025 | [Include every runner](quality/include-every-runner/README.md) | [5](quality/include-every-runner/acceptance-tests.md#l2-101-wcag-22-aa) | Playwright, Review |
| [L2-102](../specs/L2.md#l2-102-contrast-and-colour) | Contrast and colour | L1-025 | [Include every runner](quality/include-every-runner/README.md) | [4](quality/include-every-runner/acceptance-tests.md#l2-102-contrast-and-colour) | Playwright, Review |
| [L2-103](../specs/L2.md#l2-103-focus-and-screen-readers) | Focus and screen readers | L1-025 | [Include every runner](quality/include-every-runner/README.md) | [5](quality/include-every-runner/acceptance-tests.md#l2-103-focus-and-screen-readers) | Playwright, Review |
| [L2-104](../specs/L2.md#l2-104-reduced-motion) | Reduced motion | L1-025 | [Include every runner](quality/include-every-runner/README.md) | [5](quality/include-every-runner/acceptance-tests.md#l2-104-reduced-motion) | Playwright, Review |
| [L2-105](../specs/L2.md#l2-105-clear-messages) | Clear messages | L1-026 | [Explain and contain failures](quality/explain-and-contain-failures/README.md) | [4](quality/explain-and-contain-failures/acceptance-tests.md#l2-105-clear-messages) | Playwright, Review |
| [L2-106](../specs/L2.md#l2-106-one-failure-never-ends-a-run) | One failure never ends a run | L1-026 | [Explain and contain failures](quality/explain-and-contain-failures/README.md) | [4](quality/explain-and-contain-failures/acceptance-tests.md#l2-106-one-failure-never-ends-a-run) | Playwright, Unit |
| [L2-107](../specs/L2.md#l2-107-angular-workspace-and-code-style) | Angular workspace and code style | L1-027 | [Structure the workspace](platform/structure-the-workspace/README.md) | [5](platform/structure-the-workspace/acceptance-tests.md#l2-107-angular-workspace-and-code-style) | Build check |
| [L2-108](../specs/L2.md#l2-108-from-a-clean-checkout) | From a clean checkout | L1-027 | [Structure the workspace](platform/structure-the-workspace/README.md) | [3](platform/structure-the-workspace/acceptance-tests.md#l2-108-from-a-clean-checkout) | Build check, Review |
| [L2-109](../specs/L2.md#l2-109-automated-tests) | Automated tests | L1-027 | [Test without hardware](platform/test-without-hardware/README.md) | [5](platform/test-without-hardware/acceptance-tests.md#l2-109-automated-tests) | Build check |
| [L2-110](../specs/L2.md#l2-110-the-hardware-checklist) | The hardware checklist | L1-028 | [Track hardware checks](platform/track-hardware-checks/README.md) | [4](platform/track-hardware-checks/acceptance-tests.md#l2-110-the-hardware-checklist) | Build check, Review, Hardware |
| [L2-111](../specs/L2.md#l2-111-never-wait-for-hardware) | Never wait for hardware | L1-028 | [Track hardware checks](platform/track-hardware-checks/README.md) | [3](platform/track-hardware-checks/acceptance-tests.md#l2-111-never-wait-for-hardware) | Build check, Review |
| [L2-112](../specs/L2.md#l2-112-simple-white-and-free-of-filler) | Simple, white and free of filler | L1-024 | [Fit every screen](quality/fit-every-screen/README.md) | [5](quality/fit-every-screen/acceptance-tests.md#l2-112-simple-white-and-free-of-filler) | Playwright, Review |
| [L2-113](../specs/L2.md#l2-113-variety-along-the-run) | Variety along the run | L1-014 | [Draw the place](course/draw-the-place/README.md) | [6](course/draw-the-place/acceptance-tests.md#l2-113-variety-along-the-run) | Build check, Unit, Playwright, Review |
| [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) | Visual parity with the design | L1-024 | [Fit every screen](quality/fit-every-screen/README.md) | [6](quality/fit-every-screen/acceptance-tests.md#l2-114-visual-parity-with-the-design) | Playwright, Review |

## Coverage of L1 requirements

| L1 | Requirement | Designs |
| --- | --- | --- |
| [L1-001](../specs/L1.md#l1-001-a-complete-run-from-start-to-finish) | A complete run from start to finish | [Start from Home](journey/start-from-home/README.md), [Leave and return safely](journey/leave-and-return-safely/README.md), [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) |
| [L1-002](../specs/L1.md#l1-002-band-connection) | Band connection | [Connect a band](band/connect-a-band/README.md), [Recover a dropped band](band/recover-a-dropped-band/README.md), [Record diagnostics](band/record-diagnostics/README.md) |
| [L1-003](../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | Speed set from the treadmill's console | [Set speed and incline](run/set-speed-and-incline/README.md), [Match the console's distance](run/match-the-console-distance/README.md) |
| [L1-004](../specs/L1.md#l1-004-treadmill-safety-and-honesty) | Treadmill safety and honesty | [Keep the runner safe](run/keep-the-runner-safe/README.md), [Read the FitPro band](band/read-the-fitpro-band/README.md) |
| [L1-005](../specs/L1.md#l1-005-heart-rate-and-band) | Heart rate and band | [Read heart rate](band/read-heart-rate/README.md), [Read the FitPro band](band/read-the-fitpro-band/README.md), [Connect a band](band/connect-a-band/README.md) |
| [L1-006](../specs/L1.md#l1-006-simulated-band) | Simulated band | [Simulate a band](band/simulate-a-band/README.md) |
| [L1-007](../specs/L1.md#l1-007-live-metrics-with-honest-sources) | Live metrics with honest sources | [Show live metrics](metrics/show-live-metrics/README.md) |
| [L1-008](../specs/L1.md#l1-008-calorie-estimate) | Calorie estimate | [Estimate calories](metrics/estimate-calories/README.md) |
| [L1-009](../specs/L1.md#l1-009-run-control) | Run control | [Start, pause and end a run](run/start-pause-and-end/README.md), [Recover an interrupted run](run/recover-an-interrupted-run/README.md) |
| [L1-010](../specs/L1.md#l1-010-racing-simulated-runners) | Racing simulated runners | [Choose a race](racing/choose-a-race/README.md), [Race a simulated field](racing/race-a-simulated-field/README.md) |
| [L1-011](../specs/L1.md#l1-011-racing-previous-runs) | Racing previous runs | [Race a ghost](racing/race-a-ghost/README.md) |
| [L1-012](../specs/L1.md#l1-012-race-experience-and-results) | Race experience and results | [Show position and gaps](racing/show-position-and-gaps/README.md), [Build the race moments](racing/build-the-race-moments/README.md), [Show results](racing/show-results/README.md) |
| [L1-013](../specs/L1.md#l1-013-the-course-and-its-evidence) | The course and its evidence | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md), [Build the course data](course/build-the-course-data/README.md) |
| [L1-014](../specs/L1.md#l1-014-the-courses-look) | The course's look | [Draw the place](course/draw-the-place/README.md), [Move the camera](course/move-the-camera/README.md) |
| [L1-015](../specs/L1.md#l1-015-runners-on-the-course) | Runners on the course | [Animate the runners](course/animate-the-runners/README.md) |
| [L1-016](../specs/L1.md#l1-016-course-production-loading-and-drawing) | Course production, loading and drawing | [Build and load the assets](course/build-and-load-the-assets/README.md), [Render and fall back](course/render-and-fall-back/README.md), [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) |
| [L1-017](../specs/L1.md#l1-017-music) | Music | [Play music in a run](music/play-music-in-a-run/README.md), [Manage the playlist](music/manage-the-playlist/README.md), [Handle YouTube's limits](music/handle-youtubes-limits/README.md) |
| [L1-018](../specs/L1.md#l1-018-height-weight-and-weight-loss) | Height, weight and weight loss | [Keep height and weight](progress/keep-height-and-weight/README.md), [Follow weight over time](progress/follow-weight/README.md) |
| [L1-019](../specs/L1.md#l1-019-running-performance-over-time) | Running performance over time | [Review run history](progress/review-run-history/README.md), [Chart progress](progress/chart-progress/README.md) |
| [L1-020](../specs/L1.md#l1-020-the-runners-data) | The runner's data | [Store on the device](data/store-on-the-device/README.md), [Export and import](data/export-and-import/README.md), [Delete all data](data/delete-all-data/README.md) |
| [L1-021](../specs/L1.md#l1-021-security-and-privacy) | Security and privacy | [Keep data private](security/keep-data-private/README.md), [Protect the browser](security/protect-the-browser/README.md) |
| [L1-022](../specs/L1.md#l1-022-speed-and-long-run-stability) | Speed and long-run stability | [Load and respond fast](quality/load-and-respond-fast/README.md), [Last a two-hour run](quality/last-a-two-hour-run/README.md), [Keep the run clock true](run/keep-the-run-clock-true/README.md) |
| [L1-023](../specs/L1.md#l1-023-offline-use) | Offline use | [Work offline and update](quality/work-offline-and-update/README.md) |
| [L1-024](../specs/L1.md#l1-024-any-screen-at-running-pace) | Any screen, at running pace | [Fit every screen](quality/fit-every-screen/README.md) |
| [L1-025](../specs/L1.md#l1-025-accessibility) | Accessibility | [Include every runner](quality/include-every-runner/README.md) |
| [L1-026](../specs/L1.md#l1-026-error-handling) | Error handling | [Explain and contain failures](quality/explain-and-contain-failures/README.md) |
| [L1-027](../specs/L1.md#l1-027-platform-tests-and-delivery) | Platform, tests and delivery | [Structure the workspace](platform/structure-the-workspace/README.md), [Test without hardware](platform/test-without-hardware/README.md) |
| [L1-028](../specs/L1.md#l1-028-hardware-checks) | Hardware checks | [Track hardware checks](platform/track-hardware-checks/README.md) |

## Rendering the diagrams

After a `.puml` file changes, render the tree. The script needs Java, PlantUML and Graphviz.

```sh
python3 .claude/skills/writing-software-design-documents/scripts/render_puml.py docs/detailed-designs
```
