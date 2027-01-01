# Design round 0: the baseline

31 December 2026. **Superseded** by the [approved version](../designs.md#the-approved-version). This record was part of the
design index until the design was locked on 1 January 2027. Its scores are on the [scoreboard](scoreboard.md#round-0-the-baseline).

## Round 0 is the baseline

**Do not change these frames or their files in `shared/round-0/`.** Those files are a frozen copy that only round 0
uses. The files at the top of `shared/` belong to later rounds. Each later round works on its own copy of the frames, so
every round can be compared with this one.

| Frame | Kind | Contents |
| --- | --- | --- |
| [Round 0 · Baseline](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kxYf62tCnztoeJCZ9FkiQ5) | Page | Both designs, one frame for each screen |
| [Telo Run App · Round 0](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=jdJDUpfuFgetuHC17GgYEi) | Design | The clickable app: 13 screens, 204 states, day and night |
| [Brand and System · Round 0](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=d4gtxRZaNUptATr2NL82bB) | Design | Logo, wordmark and design system |
| [States: home, setup, results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=d55LuQwizkQCrZwfcCAos4) | Page | 42 states side by side |
| [States: during a run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=w2dRx9EUG99DguH5gauvbB) | Page | 43 states side by side, with the director's shots together |
| [States: progress, runs, weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=mkjg2kSsAugyGicq2bVrzr) | Page | 34 states side by side |
| [States: music and band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=wqVz5btLDZBmGULkzz88Fg) | Page | 44 states side by side |
| [States: settings, help, problems](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=iokp6m4iFfkVairVcjbkdt) | Page | 41 states side by side |
| [Phones, TV and night](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=sh3gMRQDF3ox138RdBevRR) | Page | 51 frames at other sizes and in night colours |
| [Project Brief](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=jyXkBsBhJ4QhAB9wYsWnrH) | Document | Copy of [project-brief.md](../project-brief.md) |

To review one state, open its screen and choose the state in its controls.
[Every state](round-0/states.md) lists all 204 with a link and what each one shows.

The repository's brief is the source of truth. When it changes, update the copy in Magic Patterns.

The file started from the workspace's default environment, `QuinntyneBrown/giddy`, which belongs to
another product. Do not treat that product's styling as Telo Run's.

## The idea

**One line to cross.** A finish tape, a horizon and the path ahead are all one horizontal line. It crosses the logo,
joins two letters of the wordmark, starts the countdown, breaks at the finish and waits, empty, on pages without data.

**One thing at a time.** Each screen opens with one idea and one main action. Everything else is one tap deeper. A race
shows five numbers: your place, pace, distance left, heart rate and the gap to the next runner.

**Pink is you**: your shirt, your line and your next move.

## Screens

| Screen | Shows | States | Pictures |
| --- | --- | --: | --- |
| [Home](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | One press to run | [16](round-0/states.md#home) | [Returning](round-0/frames/home.jpg), [first visit](round-0/frames/home-first-visit.jpg), [phone](round-0/frames/phone-home.jpg) |
| [Race setup](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | The race in two lines, and Start; distance, speed and runners one tap deeper | [11](round-0/states.md#race-setup) | [Setup](round-0/frames/race-setup.jpg), [distance](round-0/frames/setup-distance.jpg), [runners](round-0/frames/setup-runners.jpg), [phone](round-0/frames/phone-setup.jpg) |
| [Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | The race or free run, its camera shots, and every panel over it | [43](round-0/states.md#run) | [Race](round-0/frames/race.jpg), [countdown](round-0/frames/countdown.jpg), [ghost](round-0/frames/race-ghost.jpg), [final stretch](round-0/frames/final-stretch.jpg), [finish](round-0/frames/finish.jpg), [free run](round-0/frames/free-run.jpg), [TV](round-0/frames/race-tv.jpg), [upright tablet](round-0/frames/tablet-upright-race.jpg), [phone](round-0/frames/phone-race.jpg), [phone sideways](round-0/frames/phone-sideways-race.jpg). Shots: [side](round-0/frames/shot-side.jpg), [front](round-0/frames/shot-front.jpg), [duel](round-0/frames/shot-duel.jpg), [ground](round-0/frames/shot-ground.jpg), [sky](round-0/frames/shot-sky.jpg), [camera choice](round-0/frames/cameras.jpg). [Where a number comes from](round-0/frames/source.jpg) |
| [Results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Place and one next step; splits and the field one tap deeper | [15](round-0/states.md#results) | [Tablet](round-0/frames/results.jpg), [phone](round-0/frames/phone-results.jpg) |
| [Progress](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Your pace; totals and weight one tap deeper | [9](round-0/states.md#progress) | [Day](round-0/frames/progress.jpg), [night](round-0/frames/progress-night.jpg), [phone](round-0/frames/phone-progress.jpg) |
| [Runs and bests](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | The newest runs; older runs, bests and races one tap deeper | [9](round-0/states.md#runs-and-bests) | [Runs](round-0/frames/runs.jpg) |
| [Weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | The weight lost and its line; history and goal one tap deeper | [16](round-0/states.md#weight) | [Weight](round-0/frames/weight.jpg) |
| [Music](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | What is playing; the playlist and how it plays one tap deeper | [21](round-0/states.md#music) | [Music](round-0/frames/music.jpg) |
| [Band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Connecting, heart rate, the simulated band | [23](round-0/states.md#band) | [Connected](round-0/frames/band.jpg) |
| [Settings](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Three choices: You, The app, Your data | [26](round-0/states.md#settings) | [Settings](round-0/frames/settings.jpg) |
| [Safety and help](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Safety, shortcuts, calories, problem log | [8](round-0/states.md#safety-and-help) | [Safety](round-0/frames/safety.jpg) |
| [Privacy](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g3vXWD5EeNmWw2eQ7RW19r) | What is kept and who receives what | [1](round-0/states.md#privacy) | [With settings](round-0/states/settings-help-problems.jpg) |
| [Problems](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Missing page, crash, second tab, old app, first load | [6](round-0/states.md#problems) | [With settings](round-0/states/settings-help-problems.jpg) |

## Brand and design system

| Asset | Where |
| --- | --- |
| [Logo and wordmark sheet](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=fKGMZLqSn7EVQSLFeKHhHz) | [Picture](round-0/frames/logo-and-wordmark.jpg) |
| Logo | [Colour](round-0/brand/logo.svg), [on dark](round-0/brand/logo-on-dark.svg), [one colour](round-0/brand/logo-one-colour.svg), [app icon](round-0/brand/app-icon.svg) |
| Wordmark | [Colour](round-0/brand/wordmark.svg), [on dark](round-0/brand/wordmark-on-dark.svg), [one colour](round-0/brand/wordmark-one-colour.svg) |
| [Design system](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g3qRmu9HJdPiJi4cEnz7pT): colour, type, controls, messages, dialogs, one tap deeper, the next runner | Pictures: [day](round-0/frames/design-system.jpg), [night](round-0/frames/design-system-night.jpg) |
| Scenery: an invented stand-in for the course | [Art and its source](round-0/README.md) |

## Coverage of states

"n/a" means the state cannot happen there. Names are the states in [Every state](round-0/states.md).

| Screen | Empty | Loading | Error or failure | Success | Focus, phone, night |
| --- | --- | --- | --- | --- | --- |
| Home | `new` | `loading` | `course-error`, `storage-blocked`, `height-weight-error`, `no-speed` | `profile-saved` | Checked |
| Race setup | `no-ghosts` | `loading` | `ghost-damaged`, `own-distance-error`, `no-speed` | Starts the countdown | Checked |
| Run | `no-band` | `countdown`, `resuming` | `band-lost`, `course-failed`, `saves-failing`, `music-offline`, `recovered` | `finish`, `band-back` | Checked; always dark |
| Results | `no-weight` | `loading` | `error`, `not-saved`, `match-console-error` | `race`, `corrected` | Checked |
| Progress | `empty`, `one-run` | `loading` | `error` | `default` | Checked |
| Runs and bests | `empty` | `loading` | `error`, `set-aside` | `deleted` with Undo | Checked |
| Weight | `empty`, `one-weight` | `loading` | `error`, `add-range`, `add-future`, `goal-range` | `added`, `deleted` with Undo | Checked |
| Music | `empty`, `first-time` | `loading` | `error`, `offline`, `unavailable`, `all-failed`, `bad-link` | `added`, `removed` with Undo | Checked |
| Band | `not-connected` | `loading`, `connecting` | `failed`, `silent`, `reconnecting`, `no-bluetooth`, `not-secure` | `connected` | Checked |
| Settings | n/a | `loading`, `saving`, `importing`, `deleting` | `error`, `import-failed`, `delete-failed`, `update-failed` | `exported`, `imported` | Checked |
| Safety and help | `log-empty` | `loading` | `error` | `log-copied` | Checked |
| Privacy | n/a | n/a: part of the app | n/a | n/a | Checked |
| Problems | n/a | `opening` | All the others | n/a | Checked |

## Audit against the brief

| Flow in the [brief](../project-brief.md) | Designed in | Result |
| --- | --- | --- |
| A new runner starts within a minute | Home `new` → Run `countdown` | Met in the design: one entry, one press, one screen. Time and download size need the real app |
| Come back and run again | Home `returning` | Met: one press |
| Set the speed shown on the console at running pace | Run, speed buttons and `speed` panel | Met: a small step in one press, any whole speed in two |
| The app never implies it controls the belt | Home, setup, countdown, pause, end, finish, help | Met: every start and stop names the console |
| See place, gap and the field without clutter | Run `race`, `field` | Met: five numbers, and the speed on its own control. The whole field is one press away |
| A start, countdown, tension and finish | `countdown`, `passed`, `rival`, `final-stretch`, `finish` | Partly met, as still frames. In the final stretch the picture is drawn from the numbers: Mateo 2.8 m ahead, the arch 150 m away. Movement and sound are only described |
| Race simulated runners, past runs or both | Setup `default`, `ghost-chosen`; Run `ghost` | Met |
| Simple, white, no filler ([L2-112](../specs/L2.md#l2-112-simple-white-and-free-of-filler)) | Every screen | Met for the main action on a white ground. Race setup, Runs and Music open with one main thing and two other choices, Settings with its three sections. Pausing, speed and music stay one press away in a run |
| One breathtaking real place | All run frames | **Open.** The place is an invented stand-in until [U-03](../specs/uncertain-requirements.md#u-03-which-place-the-course-is) is settled |
| Climbs, descents, mountains and variety ([L2-113](../specs/L2.md#l2-113-variety-along-the-run)) | All run frames | **Open.** Every frame shows the same gentle path. Mountains are only on the horizon |
| A realistic runner with epic shadows ([L2-060](../specs/L2.md#l2-060-runner-figures)) | All run frames | Partly met. One continuous human body, real kit and a whole-figure shadow, as still pictures. Cloth, hair and faces are not yet good enough, and nothing moves |
| Cameras that are fun to watch ([L2-059](../specs/L2.md#l2-059-cinematic-camera)) | Run `race`, `passed`, `shot-front`, `rival`, `shot-ground`, `shot-sky`, `final-stretch`, `views`, `held-side` | Partly met, as still frames. The race picks Chase, Side, Front, Duel, Ground, Sky or Finish, and the runner can hold one of eight views. Holding one takes two presses: open Camera, then choose. Cuts, glides and blur in motion need the real app. See [runner and cameras](runner-and-cameras/README.md) |
| Live speed, pace, distance, calories, heart rate, each with its source | Run `free`, `race`, `more`, `source-heart`, `source-pace`, `source-calories` | Met in the design. "Simulated", "estimated", "signal lost" and "not connected" show at every size. Press any number in a run to read its source ([L2-027](../specs/L2.md#l2-027-the-source-of-every-metric).5). Screen readers read every source out |
| Runs without a band | Run `no-band`, Band | Met |
| Connect the band, and explain when it cannot | Band, 23 states | Met in the design; only the owner can check the real band |
| Simulated values never look measured | Everywhere they show | Met: the word "simulated" beside each |
| YouTube in one or two presses | Run music buttons, `music` panel, Music | Met. Hidden-picture audio depends on [U-01](../specs/uncertain-requirements.md#u-01-youtube-audio-with-the-picture-hidden) |
| Height, weight, goal and trend, kindly | Home `height-weight`, Weight, Progress | Met: no advice, no blame, and weight can be hidden |
| Performance over time | Progress, Runs and bests | Met |
| Keep, export, import and delete data on the device | Settings | Met |
| Offline after the first load | Home `offline`, Settings, Music `offline` | Met |
| Phone, tablet, laptop and TV | Phones, TV and night | Met in the design. Everything fits from 320 to 1920 pixels wide. TVs, laptops and sideways phones have their own wide pictures, with you, Mateo and the horizon. Nobody has tried it on a real TV |
| Touch and keyboard, WCAG 2.2 AA, reduced motion | Every state | Automated and keyboard checks passed. Screen readers and real people are untested |

Two choices made where the brief leaves room:

- One Camera button opens the list of views. A pin on the button shows that one is held.
- With reduced motion, the camera stays in Chase until the runner picks another view. Only the final stretch changes it.

## How the designs were checked

On 31 December 2026, with Playwright and axe-core on the built designs:

| Check | Result |
| --- | --- |
| axe, WCAG 2.2 A and AA plus best practice, 204 states at 1194 × 834 day and night, 390 × 844 and 320 × 640 | No violations |
| Page overflow, text off screen and control size, 204 states at eight sizes from 320 to 1920 wide | None wrong. Two long links are cut inside their own field at 320 and 667, as text fields do |
| The words "simulated", "estimated", "signal lost" and "not connected", at nine sizes including 667 × 375 | Visible in all 63 |
| Run numbers and controls that touch each other, ten states at nine sizes | None. This check was added after looking at the pages found an overlap on upright tablets |
| Run controls: 64 × 64 on tablets, 56 × 56 on phones | All meet it |
| Digit height in a race at 1194 × 834 | Place 10.6%, pace, distance left and heart rate 8.4%, gap 8.0%, speed control 3.3% |
| Keyboard, 204 states: visible focus, and 35 dialogs that take, hold and release focus | Pass |
| Pressing each run number, closing with Escape, at three sizes | The source shows, and focus returns to the number |
| Reduced motion, 204 states | Nothing moves |
| Chart colours, day and night, for colour blindness and contrast | Pass |
| Every state page, looked at | Six pages, 255 frames. Found and fixed: a wrong speed in Race setup, pages cut off before the part that matters, and an overlap on upright tablets |

The state pages were looked at as [pictures](round-0/states/) drawn from the same build, with each frame at
the place and size it has in Magic Patterns (the positions were compared and match). They were not viewed inside the
Magic Patterns editor, which needs a person to sign in.

The checks ran on a design. The app must pass them again. The independent review and the known faults are on the [scoreboard](scoreboard.md).
