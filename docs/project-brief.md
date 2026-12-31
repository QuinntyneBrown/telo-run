- Display name: Telo Run
- Repository: https://github.com/QuinntyneBrown/telo-run

---

# Telo Run

A beautiful, responsive web app that turns a treadmill run at home into a race through one breathtaking real place. It is the running member of the Telo family. The closest relative and main reference is https://github.com/QuinntyneBrown/ride-one (MIT, same owner; a checkout may exist at ~/projects/ride-one, read only). Reuse its ideas and code where they help. https://github.com/QuinntyneBrown/run-one is an unfinished earlier copy; use it only as background and never write to it.

## Who and where
One runner at home, indoors, on a treadmill, looking at a tablet, laptop or TV from a metre away while moving. Text and controls must be readable and usable at running pace. Phones work too. Everything works by touch and keyboard.

## Goals
1. A high-quality running app that feels finished: fast, stable for a two-hour run, polished on phone, tablet and desktop.
2. Live speed, pace, distance, calories and heart rate, from devices where possible and by documented calculation otherwise.
3. Races against simulated runners and against the runner's own previous runs, replayed as ghost runners.
4. One gorgeous course. This is the heart of the product.
5. Effortless music from YouTube.
6. Height, weight, weight loss over time and running performance over time.

## Devices
Use Web Bluetooth in Chrome or Edge, behind interfaces, with a simulator for each device for development and tests. Explain clearly when a browser cannot connect. Never present simulated or estimated values as measured. Label the source of every metric.
- Treadmill: support the Bluetooth Fitness Machine Service (FTMS 0x1826, Treadmill Data 0x2ACD) and the Echelon Stride, which the owner has. Its decoded frames are at https://github.com/QuinntyneBrown/ride-one/blob/bf1f51d1/docs/protocol/echelon-treadmill-frames.md and the safety decisions in docs/adr/0009-treadmill-as-a-second-machine.md of ride-one. Read speed, incline and distance. Reading comes first. The app must never start or speed up the belt without an explicit action by the runner and a visible countdown, never restart it by itself, and must always offer stop. Say that the safety key and the console always win. Never write to a firmware-update service.
- Without a treadmill connection, the runner sets the speed shown on the console with large, quick controls, and everything else still works.
- Band: Brookstone Smart Health & Fitness Band, model unknown, firmware V35960, used with the FitPro2 phone app. The owner confirms that it sends live heart rate, so live heart rate from the band is a required feature. The real band is not available during the build. Build a mock band and use it for all development, tests, demos and the visual checks. It connects like a real one, streams live heart rate, steps and calories that follow the runner's effort, and can drop out, reconnect and run low on battery.
  Put the band behind one interface with two implementations: the mock and a Web Bluetooth FitPro driver. Base the driver's service, frames and decoder on published facts (https://gadgetbridge.org/internals/specifics/fitpro-protocol/ and the Gadgetbridge FitPro source; restate facts, copy no GPL code). Where a byte is uncertain, choose the best documented interpretation, note it in docs/hardware-checks.md and carry on. Include a small diagnostic recording mode so the owner can check raw frames later. Tell the owner to disconnect the band from the phone app first. Also support the standard Heart Rate Service (0x180D). Label mock data as simulated in the interface.
- Never wait for hardware. No missing device, capture or confirmation blocks any issue, test or step of this build. Use the mock treadmill and mock band, record what remains to be checked on real devices, and continue.
- Calories: use published equations (ACSM running and walking equations with speed, incline and weight; heart rate based when a real heart rate is available). Document the formula and its sources and show the value as an estimate.

## Racing
Choose a distance or free run, then race a field of simulated runners with believable, varied pacing at chosen levels, or previous runs as ghosts, or both. Show position, gaps and the live field without clutter. Give the race a start, a countdown, moments of tension and a finish with results. A previous run replays its real recorded pace.

## The course
The MVP has exactly one map with its course data (route, distance, elevation, lap). First spend significant time on research. Compare the most beautiful real places in the world to run, choose one and justify the choice. Collect an extensive reference set covering the whole route: terrain, vegetation, water, sky, light, path surface, landmarks and small details, from many angles and at the best time of day. Record source, author and licence for each. Commit only freely licensed images and link to the rest. Base the route and elevation on real map data with its licence.
Build it with Blender (installed locally, 5.x, scriptable) and Three.js, as ride-one does: repeatable Blender scripts, compact GLB files, lazy loading, WebGPU with WebGL2 fallback. Study docs/course-realism.md, tools/blender and frontend/projects/world in ride-one. Its original course, Ibiza Sunset Strip, sets the render style. The goal is ten times better: richer light, atmosphere, water, dense believable vegetation, distant scenery, ground detail and life, with a cinematic camera. Compare every stage side by side with the references and with ride-one, and keep improving. Hold 60 fps on a mid-range tablet with quality tiers.
Runners use the same rendering approach as the cyclist of ride-one's original course (ADR 0045, tools/blender/rider.py, rider-body.ts): one connected watertight skinned mesh built by a Blender script, a humanoid armature, baked animation played from cadence, kit with thickness, vertex-coloured regions. Build natural walking, jogging, running and sprinting cycles without foot sliding, and varied bodies, kits and hair for the field.

## Music
Like ride-one, but even easier. Paste a YouTube link to add it, rename, reorder, remove, choose what plays, skip and repeat, all reachable mid-run in one or two taps. Offer YouTube video, YouTube audio with the picture hidden, and no music. Follow the YouTube player's terms and say when a video is unavailable. Seed the playlist with exactly the same two entries as ride-one, in order: https://www.youtube.com/watch?v=xfgZRgPkoME and https://www.youtube.com/watch?v=uxzgYztkaB4.

## Body and progress
Collect height and weight in metric or imperial units, on first use and any time later. Track weight over time with a goal, trend and total change. Track performance over time: distance, time, pace, calories, heart rate, best efforts and race results. Show both together in clear, kind charts without medical claims. Keep all data private on the device, with export, import and delete.

## Constraints
A static web app in the style of ride-one: Angular, TypeScript, component folders with separate ts, html and scss files, BEM class names and design tokens. No account and no backend are needed for the MVP. If any backend is added, its tests never use a database. Meet WCAG 2.2 AA, honour reduced motion, and work offline after the first load except for YouTube. No analytics.

## Success
From a clean checkout, a documented command starts the app locally. With the simulators a runner can enter height and weight, connect, choose a race, run the whole course among other runners, hear music, finish, see results, then race that run as a ghost and see progress. All tests pass. A checklist in docs/hardware-checks.md lists what only the owner can confirm with the real treadmill and band. Never mark those as verified.
