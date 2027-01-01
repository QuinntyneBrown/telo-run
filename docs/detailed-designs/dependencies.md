# Dependencies

This page records what each design waits for: other designs, packages, tools, outside sources, documents
and decisions of the owner. Nothing listed here is installed or built yet.

## Before the first slice

The [definition of done](../definition-of-done.md) puts these steps before any code of a screen:

| Needed | Where | State |
| --- | --- | --- |
| Journeys | [docs/journeys.md](../journeys.md) | Written, with [estimates](../estimates/README.md) for each design |
| Screen designs in Magic Patterns | [docs/designs.md](../designs.md) | The approved version is locked and covers every screen and state |
| HTML mocks of every screen and state | [docs/mocks/](../mocks/README.md) | Written, one file for each state |
| Design system | [docs/design-system/](../design-system/README.md) | Tokens and components taken from the mocks. Its tokens feed `tokens.scss` |
| Issues, one for each slice | [docs/issues/](../issues/README.md) | To be written from the order below |

Names of screens and states in the designs are ready for the mocks. Where an approved mock differs from the look
described in a design, the change that adopts the mock updates the design. The requirements win over both.

## Order of the designs

A design is built after those it needs. Designs in one stage that do not need each other can be built side by side.
"Needs" lists direct needs only.

### Stage 1: Foundation

| Design | Needs |
| --- | --- |
| [Structure the workspace](platform/structure-the-workspace/README.md) | Nothing |
| [Test without hardware](platform/test-without-hardware/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Track hardware checks](platform/track-hardware-checks/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Protect the browser](security/protect-the-browser/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Store on the device](data/store-on-the-device/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Keep data private](security/keep-data-private/README.md) | [Store on the device](data/store-on-the-device/README.md) |
| [Explain and contain failures](quality/explain-and-contain-failures/README.md) | [Store on the device](data/store-on-the-device/README.md), [Keep data private](security/keep-data-private/README.md) |
| [Fit every screen](quality/fit-every-screen/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Include every runner](quality/include-every-runner/README.md) | [Fit every screen](quality/fit-every-screen/README.md) |

### Stage 2: A free run

| Design | Needs |
| --- | --- |
| [Keep the run clock true](run/keep-the-run-clock-true/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Set speed and incline](run/set-speed-and-incline/README.md) | [Fit every screen](quality/fit-every-screen/README.md), [Keep the run clock true](run/keep-the-run-clock-true/README.md) |
| [Keep the runner safe](run/keep-the-runner-safe/README.md) | [Set speed and incline](run/set-speed-and-incline/README.md) |
| [Start, pause and end a run](run/start-pause-and-end/README.md) | [Set speed and incline](run/set-speed-and-incline/README.md), [Store on the device](data/store-on-the-device/README.md), [Explain and contain failures](quality/explain-and-contain-failures/README.md) |
| [Keep height and weight](progress/keep-height-and-weight/README.md) | [Store on the device](data/store-on-the-device/README.md), [Fit every screen](quality/fit-every-screen/README.md) |
| [Estimate calories](metrics/estimate-calories/README.md) | [Start, pause and end a run](run/start-pause-and-end/README.md), [Keep height and weight](progress/keep-height-and-weight/README.md) |
| [Show live metrics](metrics/show-live-metrics/README.md) | [Start, pause and end a run](run/start-pause-and-end/README.md), [Estimate calories](metrics/estimate-calories/README.md) |
| [Start from Home](journey/start-from-home/README.md) | [Start, pause and end a run](run/start-pause-and-end/README.md), [Keep height and weight](progress/keep-height-and-weight/README.md) |
| [Recover an interrupted run](run/recover-an-interrupted-run/README.md) | [Start, pause and end a run](run/start-pause-and-end/README.md) |
| [Leave and return safely](journey/leave-and-return-safely/README.md) | [Recover an interrupted run](run/recover-an-interrupted-run/README.md) |
| [Match the console's distance](run/match-the-console-distance/README.md) | [Start, pause and end a run](run/start-pause-and-end/README.md) |

### Stage 3: The band

| Design | Needs |
| --- | --- |
| [Simulate a band](band/simulate-a-band/README.md) | [Show live metrics](metrics/show-live-metrics/README.md) |
| [Connect a band](band/connect-a-band/README.md) | [Simulate a band](band/simulate-a-band/README.md) |
| [Read heart rate](band/read-heart-rate/README.md) | [Connect a band](band/connect-a-band/README.md) |
| [Recover a dropped band](band/recover-a-dropped-band/README.md) | [Connect a band](band/connect-a-band/README.md), [Read heart rate](band/read-heart-rate/README.md) |
| [Read the FitPro band](band/read-the-fitpro-band/README.md) | [Connect a band](band/connect-a-band/README.md), [Read heart rate](band/read-heart-rate/README.md), [Track hardware checks](platform/track-hardware-checks/README.md) |
| [Record diagnostics](band/record-diagnostics/README.md) | [Read the FitPro band](band/read-the-fitpro-band/README.md) |

### Stage 4: The race

| Design | Needs |
| --- | --- |
| [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | [Structure the workspace](platform/structure-the-workspace/README.md) |
| [Build the course data](course/build-the-course-data/README.md) | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) |
| [Choose a race](racing/choose-a-race/README.md) | [Start from Home](journey/start-from-home/README.md) |
| [Race a simulated field](racing/race-a-simulated-field/README.md) | [Choose a race](racing/choose-a-race/README.md) |
| [Race a ghost](racing/race-a-ghost/README.md) | [Choose a race](racing/choose-a-race/README.md), [Start, pause and end a run](run/start-pause-and-end/README.md) |
| [Show position and gaps](racing/show-position-and-gaps/README.md) | [Race a simulated field](racing/race-a-simulated-field/README.md), [Race a ghost](racing/race-a-ghost/README.md), [Show live metrics](metrics/show-live-metrics/README.md) |
| [Build the race moments](racing/build-the-race-moments/README.md) | [Show position and gaps](racing/show-position-and-gaps/README.md), [Include every runner](quality/include-every-runner/README.md) |
| [Show results](racing/show-results/README.md) | [Show position and gaps](racing/show-position-and-gaps/README.md), [Match the console's distance](run/match-the-console-distance/README.md) |

### Stage 5: The real place

| Design | Needs |
| --- | --- |
| [Render and fall back](course/render-and-fall-back/README.md) | [Build the course data](course/build-the-course-data/README.md), [Show position and gaps](racing/show-position-and-gaps/README.md), [Explain and contain failures](quality/explain-and-contain-failures/README.md) |
| [Build and load the assets](course/build-and-load-the-assets/README.md) | [Build the course data](course/build-the-course-data/README.md), [Render and fall back](course/render-and-fall-back/README.md) |
| [Draw the place](course/draw-the-place/README.md) | [Build and load the assets](course/build-and-load-the-assets/README.md) |
| [Animate the runners](course/animate-the-runners/README.md) | [Build and load the assets](course/build-and-load-the-assets/README.md), [Race a simulated field](racing/race-a-simulated-field/README.md) |
| [Move the camera](course/move-the-camera/README.md) | [Draw the place](course/draw-the-place/README.md), [Animate the runners](course/animate-the-runners/README.md), [Build the race moments](racing/build-the-race-moments/README.md) |
| [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) | [Draw the place](course/draw-the-place/README.md), [Animate the runners](course/animate-the-runners/README.md), [Move the camera](course/move-the-camera/README.md) |

### Stage 6: Music, progress and data

| Design | Needs |
| --- | --- |
| [Manage the playlist](music/manage-the-playlist/README.md) | [Store on the device](data/store-on-the-device/README.md), [Fit every screen](quality/fit-every-screen/README.md) |
| [Handle YouTube's limits](music/handle-youtubes-limits/README.md) | [Manage the playlist](music/manage-the-playlist/README.md), [Protect the browser](security/protect-the-browser/README.md) |
| [Play music in a run](music/play-music-in-a-run/README.md) | [Handle YouTube's limits](music/handle-youtubes-limits/README.md), [Start, pause and end a run](run/start-pause-and-end/README.md) |
| [Follow weight over time](progress/follow-weight/README.md) | [Keep height and weight](progress/keep-height-and-weight/README.md) |
| [Review run history](progress/review-run-history/README.md) | [Show results](racing/show-results/README.md) |
| [Chart progress](progress/chart-progress/README.md) | [Review run history](progress/review-run-history/README.md) |
| [Export and import](data/export-and-import/README.md) | [Review run history](progress/review-run-history/README.md), [Manage the playlist](music/manage-the-playlist/README.md) |
| [Delete all data](data/delete-all-data/README.md) | [Export and import](data/export-and-import/README.md) |

### Stage 7: Whole-app qualities

| Design | Needs |
| --- | --- |
| [Load and respond fast](quality/load-and-respond-fast/README.md) | [Build and load the assets](course/build-and-load-the-assets/README.md), [Play music in a run](music/play-music-in-a-run/README.md) |
| [Work offline and update](quality/work-offline-and-update/README.md) | [Build and load the assets](course/build-and-load-the-assets/README.md) |
| [Last a two-hour run](quality/last-a-two-hour-run/README.md) | [Hold 60 frames a second](course/hold-60-frames-a-second/README.md), [Play music in a run](music/play-music-in-a-run/README.md), [Read the FitPro band](band/read-the-fitpro-band/README.md) |
| [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) | [Load and respond fast](quality/load-and-respond-fast/README.md), [Work offline and update](quality/work-offline-and-update/README.md), [Chart progress](progress/chart-progress/README.md) |

Three links run both ways and are not blocking:

- The simulated band is built before the FitPro driver, and the driver's states are then tested with both.
- Race moments, music and the course read the run. The run never waits for them, so each can be added later.
- [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md) is measured again after each stage, and is complete
  only at the end.

Accessibility, containment of failures and the rules for tests apply from the first slice. Their designs are in the stage
where their shared parts are built.

## Packages

Exact versions are fixed in `frontend/package-lock.json` when the workspace is created. Before a package is added, its
current version, licence and size are checked, and `dependencies.check.mjs` reads them afterwards.

| Package | Used for | In the published app | Licence to confirm |
| --- | --- | --- | --- |
| Angular 22, its router and service worker | App, routes, offline shell | Yes | MIT |
| RxJS | Streams of band readings | Yes | Apache-2.0 |
| Three.js | Scene, WebGPU and WebGL2 | Yes, loaded on demand | MIT |
| meshopt and Basis Universal decoders | Course meshes and KTX2 textures | Yes, loaded on demand | MIT and Apache-2.0 |
| Two open fonts | Text and figures | Yes, own files | SIL OFL 1.1 |
| TypeScript, Angular CLI | Build | No | Apache-2.0 and MIT |
| Vitest | Unit tests | No | MIT |
| Playwright | Browser tests and checks | No | Apache-2.0 |
| `@axe-core/playwright` | Accessibility rules | No | MPL-2.0 |
| ESLint, Stylelint, Prettier | Rules and format | No | MIT |

Charts, routes, standings, playlists and storage use no package. The fonts are `<TO SUPPLY>` by the design system.

## Tools

| Tool | Needed by | Needed to run the app |
| --- | --- | --- |
| Node.js and npm | Everything | Yes |
| Chromium, WebKit and Firefox from Playwright | Browser tests | No |
| Blender 5.x | Course and runner models | No. Built files are supplied |
| KTX-Software | Textures, in `pack.mjs` | No |
| A computer with a graphics card | Frame rate check | No |
| PlantUML, Java and Graphviz | Diagrams in this folder | No |

## Outside services and sources

| Source | Used by | If it is missing |
| --- | --- | --- |
| Static host with HTTPS | [Structure the workspace](platform/structure-the-workspace/README.md), [protect the browser](security/protect-the-browser/README.md) | The app runs locally. No deployment is set up |
| YouTube IFrame player | [Handle YouTube's limits](music/handle-youtubes-limits/README.md) | Run without music |
| Web Bluetooth in the browser | [Connect a band](band/connect-a-band/README.md) | Run without a band, or with the simulated one |
| Gadgetbridge's protocol facts | [Read the FitPro band](band/read-the-fitpro-band/README.md) | Facts are restated in the design. No code is copied |
| ACSM, Keytel and Compendium sources | [Estimate calories](metrics/estimate-calories/README.md) | Recorded in `docs/calories.md` |
| Map, height and photograph sources | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md), [build the course data](course/build-the-course-data/README.md) | `<TO SUPPLY>` with the place. A made-up test course lets every other slice go on |
| Zwift and ride-one, as comparisons | [Meet the tenfold measures](journey/meet-the-tenfold-measures/README.md), [draw the place](course/draw-the-place/README.md) | Figures come from the [design benchmark](../research/design-benchmark.md) |

## Decision records

Each record is written in `docs/adr/` by the first slice that depends on it. `decisions.check.mjs` reads this list
(L2-107 AC5).

| Decision | Chosen in the designs | Written with |
| --- | --- | --- |
| Workspace and allowed imports | One app and six libraries, with a pure `domain` | [Structure the workspace](platform/structure-the-workspace/README.md) |
| One engine fed by time-stamped commands | `RunEngine` without a timer | [Start, pause and end](run/start-pause-and-end/README.md) |
| No treadmill interface | Speed is set by hand | [Keep the runner safe](run/keep-the-runner-safe/README.md) |
| Storage and its versions | IndexedDB behind repositories, `MemoryStore` as a fallback | [Store on the device](data/store-on-the-device/README.md) |
| One band interface, two implementations | `FitProBand` and `SimulatedBand`, with monitors kept apart | [Read the FitPro band](band/read-the-fitpro-band/README.md) |
| Calorie equations and their order | Keytel with a real heart rate, otherwise ACSM | [Estimate calories](metrics/estimate-calories/README.md) |
| How simulated runners pace | Seeded plans, set before the start | [Race a simulated field](racing/race-a-simulated-field/README.md) |
| The place | `<TO SUPPLY>` by the research | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) |
| Renderer and its fallbacks | WebGPU, WebGL2, then the simple view | [Render and fall back](course/render-and-fall-back/README.md) |
| How runners are modelled and animated | Blender scripts, one skeleton, shared animation | [Animate the runners](course/animate-the-runners/README.md) |
| Where built course files are kept | Committed, or a release with hashes if too large | [Build and load the assets](course/build-and-load-the-assets/README.md) |
| Hidden audio from YouTube | The owner's decision on U-01 | [Handle YouTube's limits](music/handle-youtubes-limits/README.md) |
| Styles in the content policy | `style-src` allows `'unsafe-inline'`. Scripts do not | [Protect the browser](security/protect-the-browser/README.md) |
| Shell and course kept apart offline | Service worker for the shell, own cache for the course | [Work offline and update](quality/work-offline-and-update/README.md) |

## Open points

None of these stops the build. Each design follows the "for now" choice of
[uncertain requirements](../specs/uncertain-requirements.md), and one place changes when the point is settled.

| Point | Waits for | Design follows | What changes when it is settled |
| --- | --- | --- | --- |
| U-01 Hidden audio | The owner, before publishing | [Play music in a run](music/play-music-in-a-run/README.md) | One value shows a small player instead |
| U-02 Ten times better | The owner's view of the final review | [Draw the place](course/draw-the-place/README.md) | Scores in the course review |
| U-03 The place | Settled in `docs/course/choice.md` | [Choose and evidence the course](course/choose-and-evidence-the-course/README.md) | Course data, plants, water, landmarks and sources |
| U-04 Bytes of the band | A recording with the real band | [Read the FitPro band](band/read-the-fitpro-band/README.md) | `FITPRO_FACTS` and a new test case |
| U-05 Standard monitors | The owner keeps or drops them | [Read heart rate](band/read-heart-rate/README.md) | `HeartRateMonitor` stays or is removed |
| U-06 Distance from a hand-set speed | The owner's first real run | [Match the console's distance](run/match-the-console-distance/README.md) | Perhaps the correction |
| U-07 Age and sex | A check of the paper, and the owner | [Estimate calories](metrics/estimate-calories/README.md) | One equation is kept or dropped |
| U-09 Frame rate on a tablet | The owner's tablet | [Hold 60 frames a second](course/hold-60-frames-a-second/README.md) | Budgets of the quality tiers |
| U-10 Eight numbers | The owner, with the screen designs | [Show position and gaps](racing/show-position-and-gaps/README.md) | Which figures are one press away |

The designs also propose figures that no requirement gives: the split of size budgets, the limits of the middle
quality tier, the cadence table and the model behind the simulated heart rate. Each is marked as a target or proposal in its
design, and is measured when its slice is built.
