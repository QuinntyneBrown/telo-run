# Design benchmark

This benchmark compares Telo Run, as described in the [project brief](../project-brief.md), with
eight of the best apps near it. It says what to learn, what to avoid and how to test whether Telo
Run is ten times better.

It follows the current decision in [AGENTS.md](../../AGENTS.md): Telo Run does not connect to the
treadmill. The runner enters the speed shown on the console, and only the heart rate band connects.

**All sources were checked on 31 December 2026.**

## Summary

- **Best app overall: Flighty, 79 out of 100.** It tracks flights, but it solves our central
  problem: showing a live, changing situation at a glance. Gentler Streak also scores 79. Flighty
  wins the tie on user experience, the heaviest category. Both are phone-first, and small on tablets.
- **Main rival: Zwift, 62.** It is the closest product to Telo Run. Its worlds and identity are
  strong. Its first run is long, its race screen is crowded, and it cannot race your own past run
  over a whole route.
- **Biggest opening:** nobody here offers a treadmill race that starts from a link, with no
  account, install or payment, and can be read from a metre away.
- **The goal can be tested.** Seven measures give a tenfold index of 10.2 if every target is met.
  See [Tenfold measures](#tenfold-measures).

## How the research was done

| Evidence | What we did |
| --- | --- |
| Official screens | Viewed every current iPad screenshot on the US App Store for all eight apps, and the iPhone set for Flighty, Gentler Streak and Runna |
| Live sites | Opened all eight home pages in Chrome at 1194 × 834 |
| Live sign-up | Walked Runna's web onboarding twice, up to the account form. Opened the Zwift, Kinomap, iFIT and Peloton sign-up pages. Submitted Zwift's form empty to see its errors |
| Journeys | Counted from official help pages where an account was needed |
| Accessibility | Ran axe-core 4.10.2 (WCAG 2.0 to 2.2, A and AA) on each home page. Read each App Store accessibility section |
| Complaints | Collected every review in the App Store's public US feeds, which stop at 500 per app: 3,379 reviews. Searched the 1,646 with three stars or fewer for common words, and read a selection for the lists below |
| Awards | Checked Apple's own award pages |

### Limits

- **We did not run on any of these apps.** We created no account, paid for nothing and used no
  treadmill. Notes about the screen during a run come from official screens and help pages.
- Store screenshots are marketing images. They show the best case and may lag behind the app.
- Motion inside the apps could not be observed. Motion notes cover the sites and what the makers
  document.
- axe checks the marketing site, not the app, and finds only some problems. Zero findings does not
  mean a site is accessible.
- Kinomap's and ROUVY's help centres and ROUVY's rider portal refused our browser (HTTP 403).
  Facts from there are marked.
- "Not observed" means we found no evidence. It does not mean the feature is missing.

### Why these eight

| App | Role in the benchmark |
| --- | --- |
| Zwift | Market leader for virtual worlds, with treadmill running and races |
| Kinomap | Real places on almost any treadmill |
| iFIT | Real places filmed for treadmills, from a treadmill maker |
| Peloton | The largest and most polished home fitness app here |
| ROUVY | Real roads with rendered riders. Its site and store page now cover cycling only |
| Runna | Leading running coach app, with treadmill control |
| Gentler Streak | Award-winning kind health and progress design |
| Flighty | **The neighbouring field:** award-winning live tracking |

We also looked at [Any Distance](https://apps.apple.com/us/app/id1545233932), a
[2023 Apple Design Award winner](https://developer.apple.com/design/awards/2023/). We left it out
because its last update was in May 2024.

## Scores at a glance

The [rubric](#rubric) explains each score.

| App | Experience /35 | Interface /30 | Logo /10 | Wordmark /10 | Accessibility /10 | Originality /5 | Total /100 |
| --- | --: | --: | --: | --: | --: | --: | --: |
| **Flighty** | 30 | 26 | 7 | 6 | 5 | 5 | **79** |
| Gentler Streak | 24 | 26 | 9 | 7 | 8 | 5 | **79** |
| Peloton | 19 | 24 | 9 | 8 | 7 | 3 | **70** |
| Runna | 22 | 23 | 8 | 7 | 4 | 2 | **66** |
| Zwift | 17 | 21 | 9 | 8 | 3 | 4 | **62** |
| ROUVY | 17 | 23 | 7 | 8 | 2 | 3 | **60** |
| Kinomap | 17 | 20 | 6 | 5 | 3 | 3 | **54** |
| iFIT | 14 | 20 | 5 | 6 | 6 | 3 | **54** |

---

## 1. Zwift

- **URLs:** [site](https://www.zwift.com/), [running page](https://www.zwift.com/run),
  [App Store](https://apps.apple.com/us/app/id1134655040)
- **Date checked:** 31 December 2026, app version 1.127.0

**Why it is among the best.** It defines the category we are entering. It is the only app here
with treadmill running, a rendered world and mass events together. It holds 4.7 stars from about
21,600 US ratings.

**Strengths**
- The world feels alive: crowds, banners, weather and a visible field of riders.
- Works with [many treadmills, foot pods and watches](https://support.zwift.com/en_us/connecting-your-devices-for-running-ry2NdSw9B).
- Remembers devices and can connect them in the background on later visits.

**Weaknesses**
- Running comes second. The home page headline is "Indoor cycling, made fun", and none of the
  eight iPad screenshots shows a runner.
- The race screen is crowded. One [official screenshot](https://apps.apple.com/us/app/id1134655040)
  shows 48 separate numbers.
- The app is listed at 3.9 GB.

| Aspect | Notes |
| --- | --- |
| Layout | Panels in every corner over the world: effort, speed, map and a ten-row rider list |
| Navigation | A Home screen leads to Routes, then a world, then a route. Settings sit behind a menu |
| Typography | Heavy, wide custom letters. Large figures read well. List text is about 0.8% of the screen height |
| Colour | Bright orange brand. Zone colours for effort. White on the orange button is 2.96:1, below the 4.5:1 AA minimum for normal text |
| Motion | Moving world and confetti. The site's hero video has a pause button and did not play under reduced motion |
| Accessibility | The developer has not declared any App Store accessibility features. axe found 3 rules broken on the site: contrast, image alternatives and link names |
| Empty and error states | Empty sign-up shows a clear message under every field. In a run, [device alerts](https://support.zwift.com/en_us/using-the-heads-up-display-when-running-rk7qR2zvr) appear at the top left and clear after 60 seconds, even if unresolved |
| Logo | A bold rounded Z. Simple, unique and strong at small sizes |
| Wordmark | Custom letters that match the interface. Very consistent |

**What users complain about**
- Crashes that lose the session: ["after the crash I have zero data"](https://apps.apple.com/us/app/id1134655040?see-all=reviews) (review, 4 October 2026).
- Dropped connections ten minutes into treadmill runs (same page, 20 December 2024).
- "Cluttered with small font" (29 August 2024) and an elevation chart that a user still could not
  read after four weeks (7 May 2024).
- [Foot pod calibration that fails and must be restarted](https://forums.zwift.com/t/revamp-calibration-system-running/550441) (forum, May 2021).
- [Speed capped at 12:00 per mile](https://forums.zwift.com/t/kickr-run-zwift-disappointment/661768)
  when Zwift controls a KICKR RUN (forum, December 2025).
- No way to race yourself. The [Personal Best Bot](https://forums.zwift.com/t/personal-best-bot/13120)
  request dates from 2018. A post in the thread says it had 772 votes in 2022. In October 2024 a
  Zwift Insider writer said racing your ghost over a route is ["not an option for runners"](https://forums.zwift.com/t/race-yourself-on-specific-route/637773).

## 2. Kinomap

- **URLs:** [site](https://www.kinomap.com/en-us/), [App Store](https://apps.apple.com/us/app/id611177969)
- **Date checked:** 31 December 2026, app version 11.8.8

**Why it is among the best.** It has the widest reach for real places on ordinary machines: its
store page claims over 280 brands and 5,000 models. It holds 4.6 stars from about 2,000 ratings.

**Strengths**
- Real routes with an elevation profile coloured by slope.
- The clearest pre-run page of the group: time, distance, climb, profile and one yellow Start.
- Free ride, map and multiplayer modes, plus a [web remote display](https://remote.kinomap.com).

**Weaknesses**
- Video quality depends on whoever filmed it.
- Setup asks people to find their exact machine model.
- It is inconsistent about itself: the site says 40,000 videos, the store page 70,000.

| Aspect | Notes |
| --- | --- |
| Layout | During a session: a row of metric tiles on top, riders on the left, slope profile along the bottom. The middle stays clear |
| Navigation | Four tabs: Browse, Challenges, Social and Profile |
| Typography | Geometric sans, with italic bold for figures. Labels are small and pale |
| Colour | Yellow and black. Yellow is kept for the main action. Black on that yellow is 12.4:1 |
| Motion | Movement comes from the video. The site's video still played under reduced motion |
| Accessibility | Declares only Dark Interface on the App Store. axe found 10 contrast failures |
| Empty and error states | The site's old sign-up and login addresses lead to a friendly 404 with a Home link. The app was not observed |
| Logo | A jagged black K on yellow. Distinctive, but harsh and hard to read as a K |
| Wordmark | "kinomap" in bold, lowercase, rounded geometric letters, evenly spaced and easy to read. Neat but ordinary: no letter is distinctive, and the soft curves do not echo the jagged symbol beside it. Used unevenly: the full name is on the [sign-up page](https://login.kinomap.com/), the site footer and the [remote display](https://remote.kinomap.com), where a yellow "screen" is added. The site header and store icon show only the symbol |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id611177969?see-all=reviews))
- "Very difficult to setup, requires login and subscription", and metric units only (25 May 2026).
- Buffering and crashes on a new iPad (22 March 2026).
- Walks are sent to Strava as runs (12 December 2025).
- A confusing device connection screen (28 January 2021).

## 3. iFIT

- **URLs:** [site](https://www.ifit.com/), [App Store](https://apps.apple.com/us/app/id1274601042)
- **Date checked:** 31 December 2026, app version 3.10.0

**Why it is among the best.** It is the strongest at filmed runs in beautiful places. It is built
into NordicTrack and ProForm treadmills, and the terrain drives the incline. It holds 4.7 stars
from about 76,000 ratings.

**Strengths**
- Place is the hero. Locations such as Preikestolen in Norway lead the screens.
- Metrics sit in one calm strip above the picture, with large numerals.
- The results screen puts the place, the numbers, the leaderboard and the incline chart together.

**Weaknesses**
- The value depends on owning the right machine and paying: $14.99 or $39.99 a month.
- The brand is split between two apps and two looks. Store screens are navy and blue, the site is
  dark teal and neon green.

| Aspect | Notes |
| --- | --- |
| Layout | A metric strip over full-screen video. Home mixes weekly totals with a featured workout |
| Navigation | Tabs plus a side menu, with rows of cards in a very large library |
| Typography | Condensed numerals read well. Card details are tiny |
| Colour | Store: navy and blue. Site: teal and neon green. No single system |
| Motion | Trainer video. The site still started a video under reduced motion |
| Accessibility | Has a public [WCAG 2.2 AA goal](https://www.ifit.com/legal/accessibility). axe found nothing on the home page. No App Store features declared |
| Empty and error states | `/join` and `/signup` both give a plain 404 with a Home link. The app was not observed |
| Logo | The store icon is the name with a chevron, so it is weak at small sizes |
| Wordmark | Slanted and energetic, but close to many sports brands |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id1274601042?see-all=reviews))
- "Content 5/5, app 0/5": the trainer runs while the machine walks (30 May 2026).
- A stop button that does nothing at first, then a long countdown. Two of five workouts were
  not recorded (2 December 2026).
- The Bluetooth link failed, the belt shut off and the incline rose by itself (14 October 2026).
- "Let us play our own music" (20 August 2026).

## 4. Peloton

- **URLs:** [app page](https://www.onepeloton.com/app), [App Store](https://apps.apple.com/us/app/id792750948)
- **Date checked:** 31 December 2026, app version 15.139.0

**Why it is among the best.** It is the biggest and best-rated app here: 4.9 stars from about
821,000 ratings, and an App Store Editors' Choice.

**Strengths**
- Very consistent dark interface with strong photography.
- Progress is clear: active days, streak, time and achievements on one tab.
- Members earn points for showing up, "not for how fast or strong you are".

**Weaknesses**
- It is an instructor library, so a run begins with browsing.
- Workouts on machines are limited to three classes a month on App One. App+ costs $28.99 a month.

| Aspect | Notes |
| --- | --- |
| Layout | Cards on black. Home stacks a streak, goal rings, badges and today's plan |
| Navigation | Four icon tabs without labels: home, classes, community and profile |
| Typography | Inter throughout, in few weights. Small captions |
| Colour | Black with purple accents. Red on the site |
| Motion | Class video. No CSS animation or video was running on the site's home page |
| Accessibility | [Commits to WCAG 2.1 AA](https://www.onepeloton.com/accessibility) on the web, subtitles on demand and a screen reader on its machines. axe found nothing. No App Store features declared |
| Empty and error states | The site's 404 says plainly that the page moved or does not exist. A country prompt covered the app page on arrival |
| Logo | A P that is also a turning crank. Simple, meaningful and strong at any size |
| Wordmark | Wide, calm capitals. Confident but plain |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id792750948?see-all=reviews))
- Indoor distance is wrong and cannot be corrected to match the treadmill (18 November 2026).
- Heart rate silently fails to connect, noticed "5 or 10 minutes in" (22 December 2026).
- A user built a plan, then could not find it (7 July 2026).
- Classes replaced with weaker playlists (21 July 2026).

## 5. ROUVY

- **URLs:** [site](https://rouvy.com/), [App Store](https://apps.apple.com/us/app/id1478239111)
- **Date checked:** 31 December 2026, app version 4.8.6

**Why it is among the best.** It is the closest visual match to our goal: rendered athletes racing
through a real, recognisable place. Its users rate it lower, 3.8 stars from 560 ratings, so learn
from its picture and not its flow.

**Strengths**
- The best race screen of the group. Data sits at the edges and the road stays clear.
- The elevation profile shows progress, hills and other riders in one strip.
- The rider's own row is a solid colour in the list, so it is easy to find.

**Weaknesses**
- Coins, points, levels, badges and "route of the day" compete on Home.
- Riders are layered over film, so light and scale cannot fully match the scene.

| Aspect | Notes |
| --- | --- |
| Layout | Position list top left, effort bottom left, route profile bottom centre, menu top right |
| Navigation | A left rail with six labelled places: Search, Home, Challenges, Routes, Events and Workouts |
| Typography | Condensed italic headings feel fast. List figures are about 1% of the screen height |
| Colour | Deep violet with a yellow accent. Zone colours for effort |
| Motion | Real film moving at the rider's speed. The site's video still played under reduced motion |
| Accessibility | No App Store features declared. axe found critical ARIA errors in 10 places. A user asked for larger type |
| Empty and error states | A short "Whoops!" 404. The app was not observed |
| Logo | An open, sliced ring that suggests motion. Good, but abstract |
| Wordmark | Strong custom capitals with the ring as the O. Logo and name work as one |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id1478239111?see-all=reviews))
- "I find the font to be too small" (3 November 2026).
- Poor discoverability. Switching rider means logging out and pairing again (21 September 2026).
- No first-time guide (7 December 2024).
- Frequent crashes on Apple TV (2 April 2026).

## 6. Runna

- **URLs:** [site](https://www.runna.com/), [App Store](https://apps.apple.com/us/app/id1594204443)
- **Date checked:** 31 December 2026, app version 9.2.0

**Why it is among the best.** It is the strongest pure running app here with a designed treadmill
mode. It holds 4.8 stars from about 37,000 US ratings and now belongs to Strava.

**Strengths**
- The best treadmill screen of the group. One huge number, the current target in green, and wide
  minus and plus buttons for belt speed.
- Treats a [plain treadmill](https://support.runna.com/en/articles/18489877-how-to-record-a-treadmill-workout)
  as a normal case, with its own steps.
- Clear troubleshooting, including signal strength for telling gym treadmills apart.

**Weaknesses**
- Ten screens of web onboarding come before the account form, and five of them only promote Runna.
- There is no world, race or picture to look at during a treadmill run.
- On iPad the run screen keeps phone-sized figures, so space is wasted. The treadmill screen appears
  only in the phone set.

| Aspect | Notes |
| --- | --- |
| Layout | During a run: target, next step, three small metrics, one large number, then speed controls |
| Navigation | Being rebuilt in version 9: Today and Plan merge into Home, and Record is new |
| Typography | Clean sans with strong size contrast. Labels are small capitals |
| Colour | Dark green, mint and coral. Dark text on coral is 6.4:1 |
| Motion | Four animations ran on the site, and the same four under reduced motion |
| Accessibility | No App Store features declared. axe found 15 contrast failures and 1 nested control |
| Empty and error states | Help covers failed connections and distance mismatches. An iPad screen shows a short, light empty state for completed plans |
| Logo | A running figure that is also an R. Clever and clear |
| Wordmark | Friendly, with the figure as the first letter. "by Strava" now crowds it |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id1594204443?see-all=reviews))
- The new version has "smaller touch buttons", harder to use mid-run (28 December 2026).
- Treadmill runners are "constantly shamed" for missing targets when the data is wrong
  (20 December 2026).
- The treadmill disconnects halfway through a run (26 August 2026).
- Freezing at the moment of stopping the run (15 August 2026).

## 7. Gentler Streak

- **URLs:** [site](https://gentlerstories.com/gentlerstreak), [App Store](https://apps.apple.com/us/app/id1576857102)
- **Date checked:** 31 December 2026, app version 6.2

**Why it is among the best.** It won the
[2024 Apple Design Award for Social Impact](https://developer.apple.com/design/awards/2024/) and was
a [2023 finalist for Visuals and Graphics](https://developer.apple.com/design/awards/2023/). It
holds 4.7 stars from about 9,000 ratings.

**Strengths**
- One picture explains progress: a line of your days inside a green band that suits you.
- Words come before numbers. Each chart starts with a plain sentence.
- Rest counts. Users can mark themselves [sick, injured or on a break](https://docs.gentler.app/understanding-your-activity-path/how-to-set-your-activity-status-active-sick-injured-on-a-bre).
- Private: "No user accounts. No servers."

**Weaknesses**
- One reviewer found nowhere to enter weight. Our brief needs weight and running shown together.
- Advice can feel vague, and useful views need a subscription.

| Aspect | Notes |
| --- | --- |
| Layout | A friendly picture, one sentence, one chart, then details |
| Navigation | Four labelled tabs: Today, Health, Workouts and Insights |
| Typography | System type with bold headings and generous spacing on phones. The tablet view leaves some text small |
| Colour | Orange brand. Green for a comfortable range. A different mood for each topic |
| Motion | A running mascot appears in the screens. No animation was running on the site at rest |
| Accessibility | Best declared support here: VoiceOver, Larger Text, Dark Interface, Differentiate Without Color Alone, Sufficient Contrast and Reduced Motion. The site is weaker: axe found 23 links without names |
| Empty and error states | The site's 404 is vague. Reviews say new users wait for data before the app is useful |
| Logo | A soft heart that is also the mascot. Warm, simple and ownable |
| Wordmark | Clean and friendly, but ordinary without the heart |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id1576857102?see-all=reviews))
- Data appears, then disappears behind a paywall (8 June 2026).
- Months of crashes on opening (12 September 2025).
- Activities cannot be edited or deleted, and there is no place for weight (25 April 2026).
- One user still felt pushed too hard (29 August 2025). Kind words are not enough if the goal is
  wrong.

## 8. Flighty

- **URLs:** [site](https://flighty.com/), [App Store](https://apps.apple.com/us/app/id1358823008)
- **Date checked:** 31 December 2026, app version 4.12.8

**Why it is among the best.** It won the
[2023 Apple Design Award for Interaction](https://www.apple.com/newsroom/2023/06/apple-announces-winners-of-the-2023-apple-design-awards/)
and holds 4.8 stars from about 171,000 ratings. A race and a flight ask the same questions: where
am I, how long is left, am I ahead or behind, and what changed?

**Strengths**
- Shows the one fact that matters now. The makers
  [model it on airport boards](https://developer.apple.com/news/?id=970ncww4), with one line per
  flight, and want it to feel "almost boringly obvious".
- Honest about estimates. Offline, it says
  ["Offline Mode · Estimating all times"](https://flighty.com/help/offline-mode) and keeps going
  without a tap.
- Turns history into a keepsake with its yearly Passport.
- Four ways to [add a flight](https://flighty.com/help/managing-my-flights), three of them without
  typing it.

**Weaknesses**
- Recent reviews report failed searches and vague errors.
- Sales messages share the channel used for urgent alerts.
- The iPad screens are the weak point: a narrow panel of small text beside a mostly empty map, in
  screenshots older in style than the phone set.

| Aspect | Notes |
| --- | --- |
| Layout | A full map with a sheet of plain facts over it. The place and the data support each other |
| Navigation | Three labelled tabs and search. Little to learn |
| Typography | System type. Size and weight show priority. Times and gates are largest. iPad text is small |
| Colour | Neutral, with green, amber and red reserved for status and always paired with words |
| Motion | Live progress follows the real flight. No animation was running on the site at rest |
| Accessibility | No App Store features declared. axe found 12 contrast failures and 4 links without names |
| Empty and error states | Excellent offline state. One user described the empty app as a blank screen with a search button |
| Logo | A detailed plane. Clear, but literal and common in its field |
| Wordmark | Plain system-style type. Neat and forgettable |

**What users complain about** ([reviews](https://apps.apple.com/us/app/id1358823008?see-all=reviews))
- Search fails, and the error does not say it must be tapped to retry (28 December 2026).
- Adverts arrive as notifications and cannot be turned off alone (1 December 2026).
- An empty screen with "no user interface to speak of" (22 November 2026).

---

## Journey counts

Rules used for counting:

- A **screen** needs at least one action. Store pages, downloads and sign-in are not counted.
- A **decision** is a choice between options. Accepting terms is not counted.
- A **field** is typed or set by the user. Optional fields and marketing boxes are not counted.
- An **action** is a named tap from the official steps, starting on the opened app.

### First visit to first run

| App | Screens | Decisions | Fields | Also required | Basis |
| --- | --: | --: | --: | --- | --- |
| Zwift | 10 | 9 | 8 | Account, 3.9 GB app, 2 agreements | [Live form](https://www.zwift.com/create-account), [first launch](https://support.zwift.com/en_us/launching-zwift-for-the-first-time-SJdaHbd6o), [routes](https://support.zwift.com/en_us/selecting-a-world-and-route-for-your-run-HkmmGH83t) |
| Runna, up to the account form | 10 | 4 | 3 | Account, app, then the plan itself | [Live walk](https://web.runna.com/survey), 13 clicks |
| Kinomap | At least 3 | At least 4 | 4 | Account, 321 MB app, 1 agreement | Live form, plus the help centre's [equipment steps](https://support.kinomap.com/hc/en-us/articles/360015523411-How-to-connect-my-equipment-to-Kinomap), read only as a search summary |
| Peloton, checkout only | 1 | 2 | 8 | Card details, 1 agreement, then the app | [Live checkout](https://www.onepeloton.com/app-membership/app-one/monthly), read from the page and not submitted |
| iFIT | Not counted | At least 2 | Not counted | Account, profile, membership, app | [Maker's steps](https://www.nordictrack.com/blog/ifit-help-get-started-ifit): download, account, profile, connect |
| ROUVY | Not counted | Not counted | Not counted | Account, 499 MB app | The portal refused our browser. The site lists [three steps](https://rouvy.com/how-rouvy-works) |
| Gentler Streak | Not counted | Not counted | 0 for an account | App | The site says there are no accounts |
| Flighty | Not counted | 1 | At least 1 | App | Choose one of four ways to add a flight |

How the Zwift figures add up:

- **Screens (10):** sign-up, licence, about yourself, what brings you, paired devices, gender, body
  measurements, avatar, Home and Routes.
- **Decisions (9):** about yourself, what brings you, speed device, gender, head, body, hair, world
  and route.
- **Fields (8):** first name, last name, email, password, confirm password, date of birth, height
  and weight.

Zwift files its first-launch guide under cycling, and says the two "about you" screens may not always
appear. Without them the count is 8 screens and 7 decisions.

A foot pod adds a [calibration run](https://support.zwift.com/en_us/calibrating-your-footpod-SJlrnnfwH).
A user describes [40 seconds at each of three speeds](https://forums.zwift.com/t/revamp-calibration-system-running/550441),
so at least two minutes.

### Coming back to run

| App | Actions | Decisions | Steps |
| --- | --: | --: | --- |
| Zwift, devices remembered | 4 | 2 | Routes, world, route, Start Run |
| Runna, smart treadmill | 5 | 2 | Workout, Start Workout, Treadmill Run, Connect Treadmill, Start |
| Runna, plain treadmill | 3 | 1 | Workout, Start Workout, Treadmill Run |
| Kinomap | At least 2 | 1 | Choose a video, Start |
| Others | Not counted | | No complete official steps found |

Zwift asks again about pairing in every session on a treadmill whose incline it controls.

### Other journeys that match ours

| Journey | What we found |
| --- | --- |
| Race other runners | Zwift has events at set times. Kinomap has multiplayer sessions. Both need other people |
| Race your past run | Not available for runners on Zwift over a whole route. Not documented for Kinomap, although one forum user says it has it |
| Change music mid-run | No official steps found in any of the eight. iFIT users ask for their own music |
| Set belt speed by hand | Runna shows large minus and plus buttons. The others were not observed |
| Log weight | Zwift asks at first launch. Gentler Streak users report no place for it |
| Recover a lost device | Zwift shows an alert for up to 60 seconds. Runna offers a help list |

## What users complain about most

We searched the 1,646 reviews of three stars or fewer for common words, such as "subscription",
"price" and "refund" for cost, or "crash", "freeze" and "buffering" for crashes. One review can count
in several columns. This is a rough guide, because a word match is not the same as a careful reading.

| App | All reviews | Three stars or fewer | Oldest review | Cost | Crashes | Connection | Sign-in | Usability |
| --- | --: | --: | --- | --: | --: | --: | --: | --: |
| Zwift | 500 | 302 | October 2021 | 28% | 18% | 14% | 9% | 14% |
| Kinomap | 158 | 82 | October 2015 | 23% | 17% | 17% | 11% | 10% |
| iFIT | 500 | 324 | October 2025 | 22% | 16% | 23% | 13% | 12% |
| Peloton | 500 | 271 | August 2025 | 22% | 17% | 10% | 6% | 17% |
| ROUVY | 221 | 145 | April 2020 | 39% | 21% | 8% | 24% | 17% |
| Runna | 500 | 203 | February 2026 | 47% | 13% | 11% | 11% | 12% |
| Gentler Streak | 500 | 197 | August 2022 | 35% | 7% | 5% | 7% | 18% |
| Flighty | 500 | 122 | August 2026 | 34% | 6% | 3% | 7% | 14% |

The newest review for every app is from December 2026. Each feed serves up to 10 pages of 50 reviews.
Kinomap and ROUVY end sooner. The other six reach the 500 limit, so their older reviews are not
included. The periods differ, from four months for Flighty to eleven years for Kinomap, so compare the
apps with care. Use the feeds to check this, for example
[Zwift's first page](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1134655040/sortBy=mostRecent/json).
Change the page number and the app ID for the rest. A page sometimes comes back empty: try it again.

**The pattern:** people love the content and leave because of cost, crashes, lost runs, dropped
connections and sign-in. Telo Run removes cost and sign-in by design. It must earn the rest.

## The biggest opportunities

In order of value:

1. **Start from a link.** Open the page and run. No account, install, card or avatar. Ask for one
   thing: the speed on the console. Height and weight can be skipped and added later.
2. **Race yourself.** This is an old, popular and unmet request. Make "race this run" the main
   action on the results screen, with the last run ready as a ghost.
3. **Design for a metre away.** Show position, gap, pace and distance left in large type. Put
   everything else in a quiet strip. Show the rivals just ahead and just behind, not a table of ten.
   Even the best apps here are weak on tablets, which is our main screen.
4. **Never lose a run.** Save as the runner goes. If the band drops, keep the race
   going, show heart rate as lost rather than frozen, and reconnect without a dialog. Flighty's offline state is the
   model.
5. **Make manual speed first class.** It is our only source of speed, so it must be the best
   control in the app. Use large, quick steps that can be pressed without breaking stride, and
   let the runner correct the final distance to match the console. Never blame the runner for it.
6. **One perfect place.** Others offer thousands of routes and the work of choosing. Offer one
   unforgettable course, with real light, water and life that film with layered riders cannot match.
7. **Say where each number comes from.** Mark every value as measured, entered, estimated or simulated. iFIT
   labels calories as estimated, but no app here showed the source of every value.
8. **Let runners bring their music.** One tap to skip, two taps to choose.
9. **Show body and running together, kindly.** One sentence, one chart and a comfortable range,
   with weight and performance on the same timeline.
10. **Make accessibility visible.** Six of the eight declare no App Store accessibility features.
    Three of the eight sites kept a video playing under reduced motion.

## Clichés to avoid

- Neon on black, speed lines and slanted capitals as a shortcut for energy.
- A runner silhouette, heart, lightning bolt or location pin as the logo.
- The first letter of the name turned into a running figure. Runna already owns it.
- A dashboard of equal tiles, where nothing is most important.
- Points, coins, levels and streak guilt on top of the run itself.
- A home screen of card rows. We have one course and should open on it.
- Long onboarding quizzes, testimonials and "you're in great company" screens.
- A shaming tone: missed targets, broken streaks and red weight charts.
- Violet and blue gradients behind everything.
- Confetti for every event. Save celebration for the finish and real bests.
- Stock photographs of athletes instead of the real place.

## Rubric

Score each line with whole points. Use the nearest anchor, then move up or down between anchors if
the evidence supports it. Judge a neighbouring app on its own equivalent journey. When a screen
could not be seen, use documentation and mark the score as low confidence.

### User experience: 35 points

| Line | Weak | Fair | Strong | Best possible |
| --- | --- | --- | --- | --- |
| First value, 10 | **2:** account, payment and long setup before any value | **5:** account needed, with value inside about 5 screens | **8:** no account, a few clear choices | **10:** value on the first screen with at most one choice |
| Coming back, 10 | **2:** repeats setup each time | **5:** 4 or 5 actions with choices | **8:** 2 actions | **10:** 1 action and it knows what you want |
| Use while live, 10 | **2:** unsafe or needs close attention | **5:** works, with small or many controls | **8:** main facts and controls are easy | **10:** understood in under a second and used without breaking stride |
| Trust and recovery, 5 | **1:** loses data or hides faults | **2:** faults are common, recovery is manual | **4:** says what is wrong and carries on | **5:** nothing is lost and every value shows its source |

### Interface: 30 points

| Line | Weak | Fair | Strong | Best possible |
| --- | --- | --- | --- | --- |
| Hierarchy, 10 | **2:** everything competes | **5:** order exists but is crowded | **8:** one clear focus per screen | **10:** right at a glance from the intended distance |
| Typography, 5 | **1:** hard to read | **3:** readable, some text too small | **4:** clear scale, used consistently | **5:** beautiful, legible and part of the identity |
| Colour, 5 | **1:** noisy or low contrast | **3:** pleasant but inconsistent | **4:** consistent, with meaning | **5:** meaningful, distinctive and never the only signal |
| Layout and navigation, 5 | **1:** users get lost | **3:** familiar, too many places | **4:** few, well-named places | **5:** almost nothing to learn |
| Motion and imagery, 5 | **1:** distracting or absent | **3:** generic | **4:** strong and relevant | **5:** explains, delights and respects reduced motion |

### Logo, wordmark, accessibility and originality: 35 points

| Line | Weak | Fair | Strong | Best possible |
| --- | --- | --- | --- | --- |
| Logo, 10 | **2:** generic or unreadable when small | **5:** competent but easily confused | **8:** simple, distinctive, clear at 16 px | **10:** unmistakable, meaningful, works in one colour and at any size |
| Wordmark, 10 | **2:** default type with no idea | **5:** neat but ordinary | **8:** distinctive and well spaced | **10:** instantly known by its letters alone and at one with the logo |
| Accessibility, 10 | **2:** clear barriers and no commitment | **5:** some support, with gaps | **8:** broad declared support, few known gaps | **10:** WCAG 2.2 AA proven by automated, keyboard, screen reader and user tests |
| Originality, 5 | **1:** a copy | **3:** familiar with some ideas of its own | **4:** a clear point of view | **5:** a new idea that others follow |

### Full scores

| Line | Zwift | Kinomap | iFIT | Peloton | ROUVY | Runna | Gentler Streak | Flighty |
| --- | --: | --: | --: | --: | --: | --: | --: | --: |
| First value /10 | 3 | 4 | 3 | 4 | 4 | 4 | 8 | 8 |
| Coming back /10 | 6 | 5 | 5 | 6 | 5 | 7 | 7 | 9 |
| Use while live /10 | 6 | 6 | 4 | 6 | 6 | 8 | 6 | 9 |
| Trust and recovery /5 | 2 | 2 | 2 | 3 | 2 | 3 | 3 | 4 |
| Hierarchy /10 | 5 | 6 | 6 | 7 | 6 | 8 | 8 | 9 |
| Typography /5 | 4 | 3 | 4 | 5 | 4 | 4 | 4 | 4 |
| Colour /5 | 4 | 4 | 3 | 4 | 4 | 4 | 5 | 4 |
| Layout and navigation /5 | 3 | 4 | 3 | 4 | 4 | 4 | 4 | 4 |
| Motion and imagery /5 | 5 | 3 | 4 | 4 | 5 | 3 | 5 | 5 |
| Logo /10 | 9 | 6 | 5 | 9 | 7 | 8 | 9 | 7 |
| Wordmark /10 | 8 | 5 | 6 | 8 | 8 | 7 | 7 | 6 |
| Accessibility /10 | 3 | 3 | 6 | 7 | 2 | 4 | 8 | 5 |
| Originality /5 | 4 | 3 | 3 | 3 | 3 | 2 | 5 | 5 |
| **Total /100** | **62** | **54** | **54** | **70** | **60** | **66** | **79** | **79** |

**How sure are we?** One reviewer scored these from the evidence above. Allow about five points
either way. Runna, Gentler Streak and Flighty are judged mainly on their phone screens. "Coming back" for Kinomap, iFIT, Peloton and ROUVY, "Use while live" for iFIT, Peloton
and Gentler Streak, and "Motion" for every app are low confidence.

### The best one

**Flighty is the best app in this benchmark, with 79.** Gentler Streak has the same total, so the tie
goes to the higher user experience score, 30 against 24. Flighty wins because it knows what matters at
each moment, stays useful when the signal drops, and says when it is estimating. Its logo, wordmark,
accessibility and tablet screens are beatable.

- **Best for kindness and progress:** Gentler Streak.
- **Best treadmill screen:** Runna.
- **Best race picture:** ROUVY.
- **Best world:** Zwift.
- **Best identity:** Peloton and Zwift.

**Target for Telo Run: at least 90, and no line below 80% of its points.** Score it with this rubric
at each design review, using a reviewer who did not make the design.

## Tenfold measures

"Ten times better" cannot be true of every detail, so it is defined as an index. Zwift is the
baseline, because it is the closest product.

| # | Measure | Zwift today | Telo Run target | Times better |
| --- | --- | --: | --: | --: |
| 1 | Data needed before the first run | 3,876 MB listed | At most 39 MB | 99, capped at 20 |
| 2 | Fields and decisions before the first run | 17 | 1 | 17 |
| 3 | Time to first value at 50 Mbps | 620 s for the download alone | At most 45 s | 13.8 |
| 4 | Screens before the first run | 10 | 1 | 10 |
| 5 | Actions to run again | 4 | 1 | 4 |
| 6 | Height of the key race figures | 0.8% of the screen for rival gaps | At least 8% | 10 |
| 7 | Numbers shown at once in a race | 48 | At most 8 | 6 |

**Tenfold index = the geometric mean of the seven ratios, each capped at 20.** With every target
met it is **10.2**. The goal passes when the index is at least 10 **and** no single ratio is below 4.
Without the cap, the download alone would dominate the result.

Notes on the baseline:

- **Measure 1** is the size on the App Store. The real download may be smaller.
- **Measure 3** is arithmetic, not a stopwatch: 3,876 MB × 8 ÷ 50 Mbps. It leaves out Zwift's
  sign-up and setup, so the true time is longer. For Telo Run, first value means the runner's figure
  is moving on the course at the runner's speed.
- **Measure 2:** Telo Run's single input is the console speed. Connecting the band is optional. Height and
  weight are offered but can be skipped. Until they are given, show no calories.
- **Measures 2 and 4** use Zwift's full documented flow. If its two optional screens are skipped, the
  ratios are 15 and 8, and the index is 9.7. Aim to beat the targets, not just meet them.
- **Measure 4:** the course, the console speed and Start share one screen, with a sensible race
  already chosen.
- **Measures 6 and 7** come from one
  [official iPad screenshot](https://apps.apple.com/us/app/id1134655040), 2732 × 2048, of a cycling
  event. Zwift's [running display](https://support.zwift.com/en_us/using-the-heads-up-display-when-running-rk7qR2zvr)
  documents the same panels. Repeat the count on a run when an account is available.
- **Measure 6 at a metre:** on an 11-inch tablet, about 160 mm high, 0.8% is 1.3 mm, or 4.4 minutes
  of arc. A letter on the 20/20 line of an eye chart is
  [5 minutes of arc](https://en.wikipedia.org/wiki/Visual_acuity). At 8% it is 12.8 mm, or 44.

### How to test the index

Use Playwright on the production build with the simulated band, at 1194 × 834.

| # | Test |
| --- | --- |
| 1 | Clear the cache. Add up the bytes transferred until the figure first moves |
| 2, 4 | Go from an empty profile to a moving run. Count required choices, fields and screens |
| 3 | Limit the network to 50 Mbps. Time from navigation to first movement, including the countdown. Report the median of 10 runs |
| 5 | With one saved run, count the presses from opening the app to the countdown |
| 6 | Measure the height of the digits for position, gap, pace and distance left. Divide by the viewport height |
| 7 | Count the visible numbers at the start, middle and finish of a 5 km race. Use the highest |

### Measures that must also pass

These protect quality. They are not part of the index, because no fair baseline could be measured.

| Measure | Target | Test |
| --- | --- | --- |
| Race your last run | At most 2 actions from Results or Home | Count presses |
| Change the music mid-run | Skip in 1 action, choose in 2 | Count presses |
| Stop the run | Always visible, 1 action, works in under 0.2 s, and says to stop the belt at the console | Check during every run state |
| Change speed mid-run | 1 action for a small step, 2 for any usual speed | Count presses |
| Smallest text in a run | At least 3% of the viewport height for figures | Measure the digits |
| Touch targets in a run | At least 64 × 64 CSS px | Measure the boxes |
| Runs lost | 0 in 50 forced reloads, closes and band drops, with at most 5 s of data missing | Automated fault tests |
| Band drop | Labelled within 2 s, no blocking dialog, reconnects by itself | Simulated band |
| Source of metrics | 100% of values say measured, entered, estimated or simulated | Check every metric and state |
| Glance test | At least 9 of 10 people name position and gap after 1 second, from 1 m | Test with real people |
| Accessibility | 0 axe violations on every screen and state, full keyboard use, reduced motion honoured | Automated and manual |
| Long run | 2 hours with steady memory, at 60 fps on a mid-range tablet | Soak test |
| Kindness | No wording that blames, and no medical claim | Copy review |

The glance test and any test on real devices need people. Until they are done, report them as not
verified.

## Using this work fairly

Learn from the ideas above, and make our own. Do not copy any app's artwork, name, logo, wording,
colour set or screen arrangement. This document links to its sources. The
[benchmark UI gallery](../benchmark-ui/README.md) holds screens of each app, which belong to their
makers, and lists points to check in this benchmark.
