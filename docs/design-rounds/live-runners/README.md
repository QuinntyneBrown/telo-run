# The live runners beside the approved pictures

Evidence for [issue 003](../../issues/003-live-runners-in-the-browser.md) and
[L2-114](../../specs/L2.md#l2-114-visual-parity-with-the-design) AC4. The pictures in [stills](stills/) are the app's own frames:
Chrome, WebGPU, ultra tier, drawn at 3840 × 2160 and shown at half that size. The approved pictures are in
[the runner and the cameras](../runner-and-cameras/README.md).

**Result: not passed.** Five of six scores reach 4. Face and hands stays at 3, and the approved Sky is still preferred.

## The scores

Each round had a new reviewer, who had not built any of it and saw only the two sets of pictures and films. The reviewers were AI agents.

| Round | Commit | Body | Face and hands | Cloth | Motion | Light | Framing | Approved pictures preferred |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | `6bbd3dc` | 3 | 3 | 3 | 4 | 3 | 3 | Chase, Duel, Sky |
| 2 | `bfadee6` | 4 | 3 | 2 | 3 | 3 | 4 | Chase, Duel, Ground, Sky |
| 3 | `144ff4d` | 4 | 3 | 3 | 4 | 4 | 4 | Chase, Ground, Sky |
| 4 | `44e855a` | 4 | 3 | 3 | 4 | 3 | 4 | Chase, Sky |
| 5 | `a4c4357` | 4 | 3 | 4 | 4 | 4 | 4 | Sky |
| 6 | `1b1d7ec` | 4 | 3 | 4 | 4 | 4 | 4 | Sky |
| 7 | `2104976` | 4 | 3 | 4 | 4 | 3 | 4 | Sky |
| 8 | `c5aa8d8` | 4 | 3 | 4 | 4 | 4 | 4 | Sky |
| 9 | `e2a2f48` | 4 | 3 | 4 | 4 | 4 | 4 | Sky |
| 10 | `4ef71e4` | 4 | 3 | 4 | 4 | 4 | 4 | Sky |

Round 10 gave the approved pictures 3, 2, 3, 4, 4 and 4.

## What is missing, and why

- **Faces.** They read as game characters: smooth skin, a fixed stare, dark mouths and hair like a cap. They come from MakeHuman's base
  face and its photographs, with hair grown in thin layers. More tuning no longer moves the score. Scanned or sculpted heads,
  hair in strands or cards, and faces that move are the next step.
- **Hands.** Every runner holds the same pose, and it does not change through the stride.
- **Sky.** From above, the far hillside shows a stretched air photo, the trees repeat, and the meadow is flat cards on a
  plain ground. It needs ground with its own plants and stones out to 400 m, and more kinds of tree.
- **Smaller faults.** Smears and a ragged hem on the shorts, a flap of skin in runner 12's armhole, blocky shoes, a flat blue
  strip of lake in Duel, and arms that stay close to the chest.

## Speed

Measured on 1 January 2027 on the build computer, an Apple M5 Pro, on its own graphics chip (WebGPU on Metal, not software), without a frame
limit, 375 m into the stretch, with eight runners. Each number is the median of 15 measurements. Other work was running on the computer.

| Tier | Frames a second at 1920 × 1200 | Slowest 95th percentile | At 3840 × 2160 | Needed |
| --- | ---: | ---: | ---: | ---: |
| Low | 462–580 | 3.4 ms | | 240 |
| Medium | 325–349 | 4.5 ms | | |
| High | 261–286 | 5.9 ms | 115–146 | 120 at 1920 × 1200 |
| Ultra | 250–283 | 5.6 ms | 103–132 | |

Most drawn in one frame, over seven shots at ten places: 148 draw calls and 247,895 triangles in low, 301 and 1,478,831 in ultra.

**Unproven:** the tablet of A-12, every phone, Windows, graphics chips from other makers, televisions, Safari and Firefox, a race of ten minutes, and
a graphics chip that is lost during a run. The older WebGL 2 way of drawing works in Chrome on this computer, and was not measured.

## See it again

Run `node frontend/projects/world/page/serve.mjs` and open `http://127.0.0.1:4300/?frozen&tier=ultra` with one of these:

| Shot | Add |
| --- | --- |
| Chase | `&shot=chase&at=200` |
| Side | `&shot=side&at=234&time=10` |
| Front | `&shot=front&at=375&time=10.5` |
| Duel | `&shot=duel&at=250&time=9` |
| Ground | `&shot=ground&at=212` |
| Sky | `&shot=sky&at=620` |
| Finish | `&shot=finish&at=375&finish=402` |
