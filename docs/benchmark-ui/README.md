# Benchmark UI gallery

Screens of the eight apps in the [design benchmark](../research/design-benchmark.md), collected on
31 December 2026. They show the interface Telo Run must be ten times better than.

**These images are not ours.** Each belongs to the app's maker and is not covered by this
repository's MIT licence. They are here for internal comparison only. Do not copy their artwork,
wording or layout, and do not use them in the product. Each folder's `sources.json` gives the owner,
source page, size and date for every file.

## The apps

| App | Images | What is shown |
| --- | --: | --- |
| [Zwift](01-zwift/README.md) | 84 | Race screen, first launch, pairing, routes, events, results and worlds. |
| [Kinomap](02-kinomap/README.md) | 47 | Session screen on tablet and TV, route page, library and live site. |
| [iFIT](03-ifit/README.md) | 53 | Workout screen, treadmill software, route builder, home and live site. |
| [Peloton](04-peloton/README.md) | 54 | Tread run screen from Peloton's own class video, app, TV and checkout. |
| [ROUVY](05-rouvy/README.md) | 58 | Ride screen, before and after its redesign, home, routes, events and course video. |
| [Runna](06-runna/README.md) | 69 | Treadmill mode, full web onboarding, plans, insights and live site. |
| [Gentler Streak](07-gentler-streak/README.md) | 72 | Today, health, rest status, recaps, workout detail, watch and widgets. |
| [Flighty](08-flighty/README.md) | 56 | Live tracking, alerts, lock screen, passport and large screen. |

## The screens to beat

| Zwift: running | Peloton: Tread run |
| --- | --- |
| <img src="01-zwift/help-run-hud-01.jpg" alt="Zwift run screen with panels in every corner" width="420"> | <img src="04-peloton/video-pace-targets-013s0.jpg" alt="Peloton Tread screen with a row of large figures and a leaderboard" width="420"> |
| **ROUVY: race** | **iFIT: workout** |
| <img src="05-rouvy/app-store-ipad-02.jpg" alt="ROUVY race on a coast road with a rider list" width="420"> | <img src="03-ifit/app-store-ipad-05.jpg" alt="iFIT mountain run with one strip of figures" width="420"> |
| **Kinomap: session** | **Runna: treadmill** |
| <img src="02-kinomap/site-01.jpg" alt="Kinomap session on a tablet with a route profile" width="420"> | <img src="06-runna/help-treadmill-01.jpg" alt="Runna treadmill mode with minus and plus speed buttons" width="420"> |

## How big and how busy

Measured from the pixels of one official screen per app. Heights are the digits, as a share of the
screen height. Counts are by eye, and leave out the clock in the phone's status bar.

| App and screen | Largest live figure | Rival figures | Numbers on screen |
| --- | --: | --: | --: |
| [Runna treadmill](06-runna/help-treadmill-01.jpg), phone | 6.8% | No rivals | 13 |
| [Peloton Tread](04-peloton/video-pace-targets-013s0.jpg) | 4.8% | 1.5% | About 35 |
| [Kinomap session](02-kinomap/site-01.jpg) | 4.3% | List closed | 11 |
| [ROUVY race](05-rouvy/app-store-ipad-02.jpg) | 4.2% | 1.0% | About 49 |
| [Zwift run](01-zwift/help-run-hud-01.jpg) | 3.4% | Not measured | At least 16, with neighbours blurred |
| [iFIT workout](03-ifit/blog-os-update-02.jpg) | 2.7% | None shown | 8 |
| **Telo Run target** | **At least 8%** | **At least 8%** | **At most 5** |

What this means:

- **Rival gaps are the widest opening.** 8% is five to eight times the size of Peloton's and ROUVY's.
- **Our own pace figure is a smaller win.** 8% is 1.7 times Peloton's and 1.2 times Runna's, and
  Runna's is on a phone held close.
- **Nobody here races in five numbers.** iFIT comes closest with 8, and it has no race. ROUVY uses
  about ten times our limit.

The limit of five comes from [L2-112](../specs/L2.md), which is newer and stricter than the eight in
the benchmark.

## The runners to beat

The brief asks for a runner nobody would call a mannequin or a toy. These are the figures to compare
it with.

| Zwift: a runner | Zwift: a race field |
| --- | --- |
| <img src="01-zwift/help-run-hud-01.jpg" alt="Zwift runner seen from behind on a road" width="420"> | <img src="01-zwift/app-store-ipad-02.jpg" alt="Zwift riders seen from behind in a race" width="420"> |
| **ROUVY: rendered riders on film** | **iFIT: a filmed person** |
| <img src="05-rouvy/video-teaser-010s0.jpg" alt="ROUVY riders drawn over mountain road film" width="420"> | <img src="03-ifit/app-store-ipad-05.jpg" alt="iFIT trainer filmed running in mountains" width="420"> |

- **Zwift's runner** is the direct rival. It is a game figure: flat cloth, simple hair and little
  shadow. This picture is from an older version, and no current one was found on Zwift's
  site. Compare with the [current app](https://www.zwift.com/run) before claiming a win. Zwift's
  [running video](https://www.zwift.com/video/how-to-collection/what-you-need-to-run-on-zwift) plays
  from YouTube, so it is linked and not copied.
- **ROUVY's riders** have better cloth and shape, but their light does not quite match the road.
- **iFIT's trainer** is a real person. That is the standard for body, cloth and light.

## What to beat, moment by moment

| Moment | Best seen here | Telo Run must |
| --- | --- | --- |
| Arriving | [Gentler Streak](07-gentler-streak/site-home-tablet.jpg): nothing in the way. Six of the other seven sites covered the first screen with a cookie or country prompt, cleared before these captures. Flighty showed a small cookie card | Open on the course with Start ready |
| Getting started | [Kinomap's route page](02-kinomap/app-store-ipad-03.jpg): facts, profile, Start | Ask for one thing, the console speed |
| Setting speed | [Runna](06-runna/help-treadmill-01.jpg): wide minus and plus | Be larger, usable mid-stride and readable from a metre |
| Racing | [ROUVY](05-rouvy/app-store-ipad-02.jpg): clear road, riders on the profile | Show position and the gaps to the rivals ahead and behind, in five numbers and no list |
| Being somewhere | [Zwift](01-zwift/video-worlds-002s0.jpg) for life, [ROUVY](05-rouvy/video-teaser-010s0.jpg) for real places | Have both in one place, with matching light |
| Racing yourself | [Peloton](04-peloton/video-pace-targets-013s0.jpg): your record as a leaderboard row | Show your last run as a runner on the course |
| Finishing | [Runna](06-runna/help-treadmill-04.jpg): correct the laps to match the treadmill | Correct the total in one step, without blame |
| Seeing progress | [Gentler Streak](07-gentler-streak/app-store-iphone-01.jpg): one line, one band, one sentence | Make the weight burn-down the largest thing on its screen |
| Keeping it | [Flighty Passport](08-flighty/passport-05.jpg) | Make each finish worth keeping |

## Points to check in the benchmark

Collecting these screens turned up three things the benchmark does not reflect:

1. **Racing your own record exists.** Peloton's Tread leaderboard has a live personal record row. It is a
   row in a list, not a runner you can see.
2. **Zwift may now offer a personal best replay to runners.** Its
   [running settings guide](https://support.zwift.com/en_us/in-game-settings-for-running-S19RqzboR)
   lists Route HoloReplay, but the
   [HoloReplay FAQ](https://support.zwift.com/en_us/holoreplay-faq-BJq2ez4yj) is filed under cycling
   and speaks only of rides. Only a test in the app can settle it.
3. **Runna labels estimates in treadmill mode.** Distance and speed say "Est." or "Estimated". It is
   the closest rival to our rule that an estimate is always marked.

Peloton also announced
[ReRuns](https://www.onepeloton.com/blog/whats-new-2026-treadmill-updates), rolling out from October
2026, which replays your outdoor route's distance and hills on the Tread.

## Limits

- We used no accounts and ran on none of these apps. Everything comes from store pages, makers' sites
  and their help pages.
- Store and marketing images show the best case. Some help pages show older versions: Zwift's run
  screen is from version 1.73, and its first-launch screens from 1.32 and 1.64.
- Kinomap's and ROUVY's help centres refuse automated access, so nothing comes from them.
- Video frames are named by time: `013s0` is 13.0 seconds.
