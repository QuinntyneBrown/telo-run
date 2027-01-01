# Telo Run issues

Work is tracked as numbered Markdown files in this folder, not as GitHub Issues.

## Browse the issues

You need Node.js 22 or later. From the repository root, run:

```sh
npm run issues
```

Open <http://127.0.0.1:4321>. There is nothing to install first. Saved changes appear by themselves,
and Ctrl+C stops the viewer. To use another port, run `PORT=5000 npm run issues`.

Without a server, open `tools/issues-viewer/index.html` in Chrome or Edge and choose the repository
folder.

The viewer lists every issue with its status, effort and checklist progress. This page appears as an
overview, and the template is left out. The totals count slices, not epics. Links to Markdown files
in `docs/` open in place, and links to issues show their status. An open issue is marked
**Blocked by** each dependency that is missing or not completed.

## Create an issue

Copy [TEMPLATE.md](TEMPLATE.md) to `NNN-short-slug.md`. Start at `001`, use the next number in
sequence and never reuse one. Then add the issue to the [index](#index).

Use the same number in the first heading, and keep the details on one line, separated by ` · `:

```markdown
# 001 — Title

**Status:** Open · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days
```

| Field | Values |
| --- | --- |
| Status | `Open` or `Completed` |
| Type | `Slice`, or `Epic` for an issue that tracks others |
| Journey | A code such as `J01` from [journeys.md](../journeys.md), or `n/a` |
| Effort | Working days. Split a slice larger than three days |

- **Dependencies:** under `## Dependencies`, link each issue that must be completed first, for
  example `- [001 — Title](001-short-slug.md)`. Write `- None` when there are none.
- **Progress:** mark checklist items with `- [ ]` or `- [x]`. An epic lists its slices as a checklist
  of links in place of the definition of done.
- **Completion:** follow the [definition of done](../definition-of-done.md), then set the status to
  `Completed`.

## Index

Issues 104 and up were built on a local branch that is not pushed, and were first numbered from 004, as their commit
messages still say. They moved up by 100 when 004 was taken on `main`.

- [001 — Browse issues in a local viewer](001-issues-viewer.md)
- [002 — Start a race from Home and finish it](002-first-running-slice.md)
- [003 — Prove the live runners in the browser](003-live-runners-in-the-browser.md)
- [004 — Show every screen and state as an HTML mock](004-html-mocks.md)
- [005 — Make the run screen right on a narrow phone](005-narrow-phone-run-screen.md)
- [006 — Show the live course in a race](006-live-course-in-a-race.md)
- [007 — Keep finished runs and race one again](007-keep-runs-and-race-them.md)
- [004 — Read and build FitPro frames, and gate every write](004-fitpro-frames-and-write-gate.md)
- [005 — Accept YouTube links and keep playlist rules](005-youtube-links-and-playlist-rules.md)
- [006 — Work out weight trend, change and body measures](006-weight-and-body-measure-rules.md)
- [007 — Decide what counts as a live heart rate, and the band rules](007-heart-rate-and-band-rules.md)
- [008 — Replay recorded runs, find best efforts and correct distance](008-ghost-replay-best-efforts-and-correction.md)
- [009 — Work out progress over time](009-progress-series.md)
- [010 — Drive the FitPro band over Web Bluetooth](010-fitpro-band-driver.md)
- [011 — Drive a standard heart rate monitor](011-standard-heart-rate-monitor-driver.md)
- [012 — Play one YouTube entry and report what goes wrong](012-youtube-player-adapter.md)
- [013 — Keep data in the browser, and cope when it cannot](013-store-on-the-device.md)
- [014 — Keep a local error log, and fuzz the decoders](014-error-log-and-decoder-fuzzing.md)
- [015 — Keep the profile, weights, playlist, settings and devices](015-repositories.md)
- [016 — Keep the screen lit, notice sleep and load YouTube's script](016-wake-lock-sleep-and-player-loader.md)
- [017 — List every check that needs real hardware](017-hardware-checklist.md)
- [018 — Record band frames for diagnosis](018-diagnostic-recording.md)
- [019 — Choose chart ticks and sum a chart up in words](019-chart-helpers.md)
- [020 — Export, import and delete the runner's data](020-export-import-delete.md)
- [021 — Export, import and delete from a page](021-data-page.md)
- [022 — Keep a weight log with a trend and a goal](022-weight-page.md)
- [023 — Say what is stored and who controls the treadmill](023-privacy-and-help.md)
- [024 — Work offline, and offer updates](024-offline-and-updates.md)
- [025 — Build the playlist](025-playlist-page.md)
- [026 — Play the playlist from YouTube](026-play-music.md)
- [027 — Keep a problem log the runner can read and clear](027-problem-log.md)
- [028 — Fit every width and pass an accessibility scan](028-fit-and-scan.md)
- [029 — Store runs and show history and best efforts](029-run-history.md)
- [030 — Chart performance over time](030-progress-page.md)
- [031 — Choose units and body details, and estimate calories](031-settings-and-calories.md)
- [032 — Connect a real band or monitor from the band page](032-connect-a-real-band.md)
- [033 — Save a diagnostic recording from the band page](033-save-a-diagnostic-recording.md)
- [034 — Choose the race](034-race-setup.md)
- [035 — Recover an interrupted run](035-recover-an-interrupted-run.md)
- [036 — Race a ghost of an earlier run](036-race-a-ghost.md)
- [037 — Set the incline, and leave a run safely](037-incline-and-leaving-a-run.md)
- [038 — Explain calories, and offer to add a weight](038-explain-calories.md)
- [039 — Repeat the last run, and see miles while running](039-repeat-the-last-run.md)
- [040 — Correct a run's distance to the console](040-correct-a-runs-distance.md)
- [041 — Show credits and map sources](041-credits.md)
- [042 — Run freely without a race](042-run-freely.md)
- [043 — Use letter shortcuts, and copy the problem log](043-keyboard-shortcuts-and-copy-log.md)
- [044 — Show splits, and race the run just finished](044-fuller-results.md)
- [045 — State the band on Home, offer body details, and hide weight](045-home-band-body-and-hidden-weight.md)
- [046 — Keep a finished run that cannot be stored](046-keep-a-run-that-cannot-be-stored.md)
- [047 — Prove offline use and a two-hour run](047-prove-offline-and-two-hours.md)
- [048 — Name new bests, heart rate and sources on results](048-results-name-new-bests.md)
- [049 — Name the race and place in the history](049-name-race-and-place-in-history.md)
- [050 — Choose music from the run screen](050-choose-music-from-the-run.md)
- [051 — Use the approved colours, typeface and logo, by day and night](051-approved-colours-typeface-logo-and-night.md)
- [052 — Reconnect or forget a remembered band](052-reconnect-or-forget-a-band.md)
- [053 — Open a past run's results](053-open-a-past-run.md)
- [054 — Scan every screen by day and night](054-scan-every-screen-by-day-and-night.md)
- [055 — Title each screen, move focus with panels and speak the race](055-titles-focus-and-announcements.md)
- [056 — Say when the band was lost, and open music with M](056-lost-band-note-and-music-shortcut.md)
- [057 — Check that there is no treadmill connection and no account](057-check-no-treadmill-and-no-account.md)
- [058 — Send the browser protection headers](058-protect-the-browser-with-headers.md)
- [059 — Show the live course behind the run](059-show-the-live-course-in-the-run.md)
- [060 — Choose the simple view and the course quality](060-choose-simple-view-and-quality.md)
- [061 — Use the approved navigation](061-approved-navigation.md)
- [062 — Say when a run cannot be saved as it goes](062-say-when-a-run-cannot-be-saved.md)
- [104 — Read and build FitPro frames, and gate every write](104-fitpro-frames-and-write-gate.md)
- [105 — Accept YouTube links and keep playlist rules](105-youtube-links-and-playlist-rules.md)
- [106 — Work out weight trend, change and body measures](106-weight-and-body-measure-rules.md)
- [107 — Decide what counts as a live heart rate, and the band rules](107-heart-rate-and-band-rules.md)
- [108 — Replay recorded runs, find best efforts and correct distance](108-ghost-replay-best-efforts-and-correction.md)
- [109 — Work out progress over time](109-progress-series.md)
- [110 — Drive the FitPro band over Web Bluetooth](110-fitpro-band-driver.md)
- [111 — Drive a standard heart rate monitor](111-standard-heart-rate-monitor-driver.md)
- [112 — Play one YouTube entry and report what goes wrong](112-youtube-player-adapter.md)
- [113 — Keep data in the browser, and cope when it cannot](113-store-on-the-device.md)
- [114 — Keep a local error log, and fuzz the decoders](114-error-log-and-decoder-fuzzing.md)
- [115 — Keep the profile, weights, playlist, settings and devices](115-repositories.md)
- [116 — Keep the screen lit, notice sleep and load YouTube's script](116-wake-lock-sleep-and-player-loader.md)
- [117 — List every check that needs real hardware](117-hardware-checklist.md)
- [118 — Record band frames for diagnosis](118-diagnostic-recording.md)
- [119 — Choose chart ticks and sum a chart up in words](119-chart-helpers.md)
- [120 — Export, import and delete the runner's data](120-export-import-delete.md)
- [121 — Export, import and delete from a page](121-data-page.md)
- [122 — Keep a weight log with a trend and a goal](122-weight-page.md)
- [123 — Say what is stored and who controls the treadmill](123-privacy-and-help.md)
- [124 — Work offline, and offer updates](124-offline-and-updates.md)
- [125 — Build the playlist](125-playlist-page.md)
- [126 — Play the playlist from YouTube](126-play-music.md)
- [127 — Keep a problem log the runner can read and clear](127-problem-log.md)
- [128 — Fit every width and pass an accessibility scan](128-fit-and-scan.md)
- [129 — Store runs and show history and best efforts](129-run-history.md)
- [130 — Chart performance over time](130-progress-page.md)
- [131 — Choose units and body details, and estimate calories](131-settings-and-calories.md)
- [132 — Connect a real band or monitor from the band page](132-connect-a-real-band.md)
- [133 — Save a diagnostic recording from the band page](133-save-a-diagnostic-recording.md)
- [134 — Choose the race](134-race-setup.md)
- [135 — Recover an interrupted run](135-recover-an-interrupted-run.md)
- [136 — Race a ghost of an earlier run](136-race-a-ghost.md)
- [137 — Set the incline, and leave a run safely](137-incline-and-leaving-a-run.md)
- [138 — Explain calories, and offer to add a weight](138-explain-calories.md)
- [139 — Repeat the last run, and see miles while running](139-repeat-the-last-run.md)
- [140 — Correct a run's distance to the console](140-correct-a-runs-distance.md)
- [141 — Show credits and map sources](141-credits.md)
- [142 — Run freely without a race](142-run-freely.md)
- [143 — Use letter shortcuts, and copy the problem log](143-keyboard-shortcuts-and-copy-log.md)
- [144 — Show splits, and race the run just finished](144-fuller-results.md)
- [145 — State the band on Home, offer body details, and hide weight](145-home-band-body-and-hidden-weight.md)
- [146 — Keep a finished run that cannot be stored](146-keep-a-run-that-cannot-be-stored.md)
- [147 — Prove offline use and a two-hour run](147-prove-offline-and-two-hours.md)
- [148 — Name new bests, heart rate and sources on results](148-results-name-new-bests.md)
- [149 — Name the race and place in the history](149-name-race-and-place-in-history.md)
- [150 — Choose music from the run screen](150-choose-music-from-the-run.md)
- [151 — Use the approved colours, typeface and logo, by day and night](151-approved-colours-typeface-logo-and-night.md)
- [152 — Reconnect or forget a remembered band](152-reconnect-or-forget-a-band.md)
- [153 — Open a past run's results](153-open-a-past-run.md)
- [154 — Scan every screen by day and night](154-scan-every-screen-by-day-and-night.md)
- [155 — Title each screen, move focus with panels and speak the race](155-titles-focus-and-announcements.md)
- [156 — Say when the band was lost, and open music with M](156-lost-band-note-and-music-shortcut.md)
- [157 — Check that there is no treadmill connection and no account](157-check-no-treadmill-and-no-account.md)
- [158 — Send the browser protection headers](158-protect-the-browser-with-headers.md)
- [159 — Show the live course behind the run](159-show-the-live-course-in-the-run.md)
- [160 — Choose the simple view and the course quality](160-choose-simple-view-and-quality.md)
- [161 — Use the approved navigation](161-approved-navigation.md)
- [162 — Say when a run cannot be saved as it goes](162-say-when-a-run-cannot-be-saved.md)
- [163 — Lay out Home as its mock does](163-home-to-its-mock.md)
- [164 — Change the race on Home](164-change-the-race-on-home.md)
- [165 — Take colour and type from the design system](165-load-the-design-tokens.md)
- [166 — Run with reduced motion](166-reduced-motion.md)
- [167 — Say where the numbers come from](167-where-numbers-come-from.md)
- [168 — Let the screen sleep when the run is over](168-let-the-screen-sleep.md)
- [169 — Ask before keeping a very short run](169-ask-before-keeping-a-short-run.md)
- [170 — Offer the console's distance on results](170-correct-distance-on-results.md)
- [171 — Help with a silent band and show its battery](171-help-with-a-silent-band.md)
- [172 — Download the course and say when it is ready offline](172-ready-offline.md)
- [173 — Work out the first run's calories from a later weight](173-weight-after-the-first-run.md)
- [174 — Start a run while the course loads](174-start-while-the-course-loads.md)
- [175 — Read steps and calories, and write as the real band allows](175-read-the-real-band.md)
- [176 — Install the app on this computer at https://run.local](176-install-at-run-local.md)
- [177 — Match the owner's Brookstone band](177-match-the-owners-band.md)
- [178 — Race on your own steps](178-race-on-your-own-steps.md)
- [179 — Draw the race as designed](179-draw-the-race-as-designed.md)
- [180 — Say who you pass and who passes you](180-say-who-you-pass.md)
- [181 — Choose the camera in a race](181-choose-the-camera.md)
- [182 — Show the course map and the climb in a race](182-map-and-climb-in-more.md)
