# Effect catalogue

All 36 effects, what each does, how it is built, and what to change to tune it. Numbers match the demo page. Every effect lives in `src/effects/` and is registered in `src/effects/index.js`.

"Tune" lists the constants inside the effect's `mount` function. Effects that follow the pointer smooth their motion with `damp(k, dt)`; a larger `k` follows more tightly.

## Trails (`trails.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 01 | Dot Trail | Fourteen dots follow the pointer's recent path, shrinking and fading. | `N` dots; the `3` in `h[i * 3]` is the gap between dots |
| 02 | Line Trail | A line through the last 26 positions, thinner and fainter toward the tail. | `N` segments; stroke width formula |
| 03 | Ghost Copies | Five faded copies of an arrow lag behind the pointer. | `N` copies; the `5` is the lag in frames |
| 08 | Comet Tail | A tapered, glowing tail of 30 dots, one per frame of history. | `N` length; size and glow in the `dot` call |
| 09 | Follow Chain | Ten dots, each easing toward the one before it. | `N`; `0.35` follow factor |
| 10 | Word Trail | The letters of a word trail the pointer along its path. | `word`; the `5` is letter spacing in frames |
| 13 | Ink Brush | Draws a stroke that thins as the pointer speeds up and fades after about a second. | radius formula `10 - speed / 160`; fade `duration` |
| 14 | Pixel Trail | Leaves fading squares on a 10 px grid wherever the pointer passes. | `SIZE`; fade `duration` |

## Followers (`followers.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 04 | Lag Ring | A ring that eases toward the pointer. | `follower(ctx, 0.12)` |
| 05 | Dot & Ring | An exact dot plus a lagging ring. | ring factor `0.18` |
| 06 | Elastic Blob | A blob that stretches along the direction and speed of movement. | stretch cap `0.9`; divisor `1500` |
| 07 | Gooey Follow | Five circles chained together and merged by an SVG blur-and-contrast filter. | `stdDeviation` (merge softness); the `20 -9` matrix values |
| 15 | Orbit Dots | Three dots orbiting a smoothed point under the pointer. | orbit radius `20`; speed `3` |
| 16 | Heading Arrow | An arrow that turns to face the direction of travel and keeps its heading at rest. | speed threshold `60`; turn rate `0.25` |
| 17 | Crosshair | Full-width and full-height lines with a live coordinate readout. | line opacity; label offset |

## Particles (`particles.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 11 | Sparkles | Small stars spawn as the pointer travels and drift down while fading. | `onTravel` distance `14`; sizes `9 to 16`; `duration` |
| 12 | Confetti | Coloured rectangles spawn and fall with a spin. | distance `12`; `colors`; fall range `30 to 70` |

Both spawn by distance travelled, not time, so a stationary pointer produces nothing.

## Reveal (`reveal.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 18 | Spotlight | Text is faint everywhere except inside a soft circle around the pointer. | mask radius `70`; text and `BIG` font |
| 19 | Invert Circle | A circle flips the colours of what lies beneath it, using `mix-blend-mode: difference`. | circle size `84`; needs a light stage background |
| 20 | Magnifier | A circular lens shows a 2x copy of the text under the pointer. | `ZOOM`, `R`; the copy text |

Invert Circle sets `isolation: isolate` on the stage so the blend only sees the stage, not the page behind it.

## Hover targets (`interactive.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 21 | Hover Grow | A small ring grows and tints when the pointer is near a link. | sizes `20` and `72`; the `14` px reach |
| 22 | Magnetic | A button leans toward the pointer when it is within 110 px. | reach `110`; pull `0.35` |
| 23 | Snap to Button | A ring becomes a box that wraps the hovered button. | the `6` px reach; transition times |
| 24 | View Label | A "View" pill follows the pointer over a picture and shrinks away outside it. | label text; follow factor |
| 25 | Tooltip | A tooltip follows the pointer while it is over the bell. | tooltip offset `(+30, -22)` |
| 26 | Text Ring | Text on a circular path rotates around the pointer. | text string; spin speed `60` deg/s |
| 35 | Tilt Card | A card tilts toward the pointer in 3D. | tilt `22` degrees; `perspective(500px)` |

These effects detect hover from geometry (`ctx.over`), not from `:hover`, because the pointer is tracked on the stage rather than on each target.

## Press and drag (`clicks.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 27 | Click Ripple | An expanding ring on every press. | `size 120`, `duration 700` |
| 28 | Click Burst | Ten short rays shoot outward on every press. | `N`; travel `8 to 38` px |
| 29 | Hold to Fill | A ring fills while the button is held and fires `fx:hold-complete` on the stage at 100%. | hold time `0.9` s; release speed `3` |
| 30 | Drag Select | A marquee box; dots inside it turn to the accent colour. | `COLS`, `ROWS`, padding |
| 31 | Text Select | Words highlight on hover, and a drag selects a run of words. | the sentence; highlight colours |
| 36 | Rubber Band | An elastic line from a fixed dot to a spring-driven end that follows the pointer. | spring `K 220`, `DAMP 13`; thinning formula |

To act on Hold to Fill, listen on the stage: `stage.addEventListener('fx:hold-complete', () => ...)`.

## Grid fields (`fields.js`)

| # | Effect | What it does | Tune |
|---|---|---|---|
| 32 | Repel Dots | A dot grid whose dots are pushed away from the pointer. | reach `R 90`; push `38`; grid gap `20` |
| 33 | Grid Bulge | Dots near the pointer swell and take the accent colour. | reach `R 80`; scale `3.2` |
| 34 | Compass Field | Needles all rotate to point at the pointer. | grid gap `24`; needle size |

The falloff is `(1 - distance / R)²`, so influence drops smoothly to zero at the edge of `R`.

## Performance notes

- Effects that create many elements per frame (Ink Brush, Sparkles, Confetti) remove each one when its animation ends. Ink Brush adds at most 12 circles in one frame.
- Grid effects update every cell on every frame. At the demo size that is roughly 40 to 65 elements. On a full-page stage, raise the grid gap.
- Effects only update while mounted. The demo mounts a stage only when it is on screen.
