- Display name: Telo Run
- Repository: https://github.com/QuinntyneBrown/telo-run

---

# Telo Run

A beautiful, responsive web app that turns a treadmill run at home into a race through one breathtaking real place. It is the running member of the Telo family. The closest relative and main reference is https://github.com/QuinntyneBrown/ride-one (MIT, same owner; a checkout may exist at ~/projects/ride-one, read only). Reuse its ideas and code where they help. https://github.com/QuinntyneBrown/run-one is an unfinished earlier copy; use it only as background and never write to it.

## Who and where
One runner at home, indoors, on a treadmill, looking at a tablet, laptop or TV from a metre away while moving. Text and controls must be readable and usable at running pace. Phones work too. Everything works by touch and keyboard.

## Look: simple, white, no filler
The owner's rules for every screen. They win over any wish to show more, and over any label rule elsewhere in this brief.
- Simple first, deeper on request, like an onion. Each screen opens with one idea and one main action. Everything else is one tap deeper. If a screen feels busy, take something away before restyling it.
- No filler. Every word, number, picture and control must help the runner right now, or it goes. No slogans, no repeated facts, no decorative cards.
- No captions unless absolutely needed. Do not print "measured", "calculated" or "entered" beside numbers: that is one tap deeper and read out by screen readers. Show a word only when a number should not be taken at face value: simulated, estimated, signal lost, not connected.
- No beige, cream, ivory or sand in the light theme. Pure white grounds, near-black text, neutral grey lines and one accent. Nike.com is the reference for confidence: big type, big picture, lots of empty space, one button.
- The Home and Weight screens the owner approved as the direction: Home is the place, "5 km race", Start and Change. Weight is the burn-down chart, the total lost and Add a weight, with history and goal behind one tap. The owner loves the weight burn-down. Keep it the hero of that screen and never bury it.
- A design round that adds clutter has failed, whatever its score.

## The owner's decisions, 1 January 2027
- The design phase is over. No more design rounds: lock the best design so far and build it now.
- The first run starts with one press. Height and weight are asked for after it.
- Racing a past run goes straight to the countdown.
- A race has a moving start: everyone is already running and crosses the line together at zero.
- The finish screen is the result, with the details one press away.

## The app is the design
The owner's rule: the finished app has 100 % visual parity with the approved design.
- Every screen, state, size and theme matches the approved Magic Patterns design and its HTML mock with zero differing pixels. No masks, no tolerance, no "close enough".
- Parity is part of every issue, not a clean-up at the end. An issue that changes what is seen is not done until its own screens match.
- The runners and the course count too. A Blender picture and a live Three.js picture can never be the same pixel for pixel, so first make the live runners and cameras look at least as good as the approved pictures, side by side. Then put the app's own frames into the design, and match those exactly.
- Build the live runners, course light and camera shots early, so that there is time to get them right.
- When they differ, fix the app. Never change the design to match a weaker app.

## Goals
1. A high-quality running app that feels finished: fast, stable for a two-hour run, polished on phone, tablet and desktop.
2. Live speed, pace, distance, calories and heart rate, with heart rate from the band, speed and distance estimated from the steps the band counts and the runner's stride, and the rest by documented calculation.
3. Races against simulated runners and against the runner's own previous runs, replayed as ghost runners.
4. One gorgeous course. This is the heart of the product.
5. Effortless music from YouTube.
6. Height, weight, weight loss over time and running performance over time.

## Devices
Use Web Bluetooth in Chrome or Edge for the band, behind an interface, with a simulator for development and tests. Explain clearly when a browser cannot connect. Never present simulated or estimated values as measured. Keep the source of every metric one tap away, and show it only as the Look section says.
- Treadmill: the app does not connect to a treadmill, and since 1 January 2027 no screen sets, reads or reports anything of it: the runner's own steps move them (L2-115). The owner's Echelon Stride enforces security that prevents it, and the owner decided to leave every treadmill connection out. Do not build a treadmill driver, a mock treadmill, belt controls or FTMS support. The runner sets the speed and incline shown on the console with large, quick controls that work at running pace. The app works out pace and distance from them. The app cannot control or stop the belt and must never imply that it can. Say that the safety key and the console always win.
- Band: Brookstone Smart Health & Fitness Band, model unknown, firmware V35960, used with the FitPro2 phone app. The owner confirms that it sends live heart rate, so live heart rate from the band is a required feature. The real band is not available during the build. Build a mock band and use it for all development, tests, demos and the visual checks. It connects like a real one, streams live heart rate, steps and calories that follow the runner's effort, and can drop out, reconnect and run low on battery.
  Put the band behind one interface with two implementations: the mock and a Web Bluetooth FitPro driver. Base the driver's service, frames and decoder on published facts (https://gadgetbridge.org/internals/specifics/fitpro-protocol/ and the Gadgetbridge FitPro source; restate facts, copy no GPL code). Where a byte is uncertain, choose the best documented interpretation, note it in docs/hardware-checks.md and carry on. Include a small diagnostic recording mode so the owner can check raw frames later. Tell the owner to disconnect the band from the phone app first. Also support the standard Heart Rate Service (0x180D). Label mock data as simulated in the interface.
- Never wait for hardware. No missing device, capture or confirmation blocks any issue, test or step of this build. Use the mock band, record what remains to be checked on the real band, and continue.
- Calories: use published equations (ACSM running and walking equations with speed, incline and weight; heart rate based when a real heart rate is available). Document the formula and its sources and show the value as an estimate.

## Racing
Choose a distance or free run, then race a field of simulated runners with believable, varied pacing at chosen levels, or previous runs as ghosts, or both. Show position, gaps and the live field without clutter. Give the race a start, a countdown, moments of tension and a finish with results. A previous run replays its real recorded pace.

## The course
The MVP has exactly one map with its course data (route, distance, elevation, lap). First spend significant time on research. Compare the most beautiful real places in the world to run, choose one and justify the choice. Collect an extensive reference set covering the whole route: terrain, vegetation, water, sky, light, path surface, landmarks and small details, from many angles and at the best time of day. Record source, author and licence for each. Commit only freely licensed images and link to the rest. Base the route and elevation on real map data with its licence.
Build it with Blender (installed locally, 5.x, scriptable) and Three.js, as ride-one does: repeatable Blender scripts, compact GLB files, lazy loading, WebGPU with WebGL2 fallback. Study docs/course-realism.md, tools/blender and frontend/projects/world in ride-one. Its original course, Ibiza Sunset Strip, sets the render style. The goal is ten times better: richer light, atmosphere, water, dense believable vegetation, distant scenery, ground detail and life, with a cinematic camera. Compare every stage side by side with the references and with ride-one, and keep improving. Hold 60 fps on a mid-range tablet with quality tiers.
Runners use the same rendering approach as the cyclist of ride-one's original course (ADR 0045, tools/blender/rider.py, rider-body.ts): one connected watertight skinned mesh built by a Blender script, a humanoid armature, baked animation played from cadence, kit with thickness, vertex-coloured regions. Build natural walking, jogging, running and sprinting cycles without foot sliding, and varied bodies, kits and hair for the field.

## The runner: epic realism
The owner rejected the first runner: smooth joined shapes, balloon shorts, no muscle and hardly any shadow. The runner is the figure the eye rests on for the whole run, so it gets the same care as the course.
- At least as good as Telo Ride's rider in every respect, and better in body, face, hands, cloth and light. Study ride-one's tools/blender/rider.py, rider-body.ts, rider-shade.ts, rider-finish.ts, rider-shadows.ts and sun-shadow.ts first.
- NO CONNECTED BLOCKS. Never build a figure from capsules, tubes, balls, metaballs or separate rigid parts, in the app, in concept art or as a stand-in. One continuous skinned mesh with real human anatomy: shoulder blades, spine, glutes, hamstrings, calves, knees, ankles, hands with fingers, ears and a face. Shoes, hair and clothes are modelled, not painted on.
- Start from a detailed human base. A CC0 base mesh, or another base whose licence allows use and redistribution, may be used and its source and licence recorded. Sculpted detail is baked to normal and occlusion maps.
- Real materials: skin with pores, soft light through ears and fingers and a little sweat; technical cloth with weave, seams and folds that move with the stride; shoes with mesh, laces and a worn sole; hair with strands, not a cap.
- Real motion from a real running gait: pelvis turn, shoulder counter-turn, heel lift, forefoot push, arm swing, head steady. Licensed motion capture may be used. No foot sliding.
- Epic shadows: a long, crisp, moving sun shadow of the whole figure on the path, self-shadow under the arms, chin and shirt, contact shadow under each foot, and light bounced from the ground. Every runner in the field casts one.
- Prove it with close renders from behind, the side, the front and the feet, in motion, beside photographs of real runners and Telo Ride's rider. If someone would call it a mannequin or a toy, it is not finished.

## The cameras: fun to watch
The owner's rule: the runners and the camera angles are mandatory, and the race must look like televised sport. Start from docs/design-rounds/runner-and-cameras.
- A director picks the shot, so the runner never has to. It cuts or glides between Chase, Side, Front, Duel, Ground, Sky and Finish, and each shot is chosen by what is happening in the race: a rival close ahead is a Duel, a climb or a long view is Sky, the last stretch is Finish.
- Speed must be felt. Keep shots low and close, let flowers, grass and rocks rush past near the lens, and blur what moves while the runner stays sharp.
- Every shot is composed. Nobody blocks the runner, no head or foot is cut by accident, and the numbers never cover a runner.
- Chase is the home shot. The runner can hold any shot in one press, and it stays held.
- With reduced motion there is one steady Chase, with no cuts.

## Variety, hills and mountains
The owner's rule: the run must never feel like the same picture for half an hour.
- Up hills, down hills, mountains. The route has real climbs and real descents, and mountains stand over it. The runner sees the climb coming, feels the crest open the view, and runs down the other side. Bodies lean, shorten and lengthen their stride with the slope, and the camera shows how steep it is.
- Research the views. Before choosing the place, study what a runner really sees along each candidate route, view by view and in both directions: where the mountains open up, where the water appears, what each crest reveals. Start from docs/research/course-views.md. Choose the route with the best run of views, not one famous photo.
- The place changes. The route passes through clearly different stretches, such as a rocky pass, a meadow, woodland shade, a lake or coast, a ridge or a village, each with its own path surface, plants, shapes and colour. Something new comes into view at least every 60 seconds.
- The light changes slowly through the run, and a second lap is never a copy of the first.
- The race changes. Runners surge, fade, run in small groups, pass and are passed. The moments differ from one race to the next.
- The camera changes gently at natural moments, and stays where the runner puts it if they choose a view.
- Variety is in the world, never in more panels, numbers or messages on the screen. Keep the real place honest: vary it with what is really there.

## Music
Like ride-one, but even easier. Paste a YouTube link to add it, rename, reorder, remove, choose what plays, skip and repeat, all reachable mid-run in one or two taps. Offer YouTube video, YouTube audio with the picture hidden, and no music. Follow the YouTube player's terms and say when a video is unavailable. Seed the playlist with exactly the same two entries as ride-one, in order: https://www.youtube.com/watch?v=xfgZRgPkoME and https://www.youtube.com/watch?v=uxzgYztkaB4.

## Body and progress
Collect height and weight in metric or imperial units, after the first run and any time later. Track weight over time with a goal, trend and total change. Track performance over time: distance, time, pace, calories, heart rate, best efforts and race results. Show both together in clear, kind charts without medical claims. Keep all data private on the device, with export, import and delete.

## Constraints
A static web app in the style of ride-one: Angular, TypeScript, component folders with separate ts, html and scss files, BEM class names and design tokens. No account and no backend are needed for the MVP. If any backend is added, its tests never use a database. Meet WCAG 2.2 AA, honour reduced motion, and work offline after the first load except for YouTube. No analytics.

## Success
From a clean checkout, a documented command starts the app locally. With the band simulator a runner can enter height and weight, connect the band, choose a race, run the whole course among other runners, hear music, finish, see results, then race that run as a ghost and see progress. All tests pass. A checklist in docs/hardware-checks.md lists what only the owner can confirm with the real band. Never mark those as verified.
