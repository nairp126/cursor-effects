# Cursor effects

A reference library in plain JavaScript: **36 cursor effects**, **10 interface transitions**, **10 interface tips** and **10 form and flow patterns**. No framework, no runtime dependencies. Each one is a small function you can copy into any project.

Kept as a reference, not a product. It is not connected to any other project.

## Run the demo

```
npm start        # http://localhost:5173
npm test         # needs `npm install` once (jsdom, for the smoke tests)
```

The page shows one stage per effect, in a grid. Move, press or drag inside a stage. Effects only run while their stage is on screen.

The 10 transitions have their own page: `http://localhost:5173/transitions.html`. The interface tips are at `http://localhost:5173/tips.html` and the form and flow patterns at `http://localhost:5173/patterns.html`.

## The 36 effects

| Group | File | Effects |
|---|---|---|
| Trails | `src/effects/trails.js` | 01 Dot Trail, 02 Line Trail, 03 Ghost Copies, 08 Comet Tail, 09 Follow Chain, 10 Word Trail, 13 Ink Brush, 14 Pixel Trail |
| Followers | `src/effects/followers.js` | 04 Lag Ring, 05 Dot & Ring, 06 Elastic Blob, 07 Gooey Follow, 15 Orbit Dots, 16 Heading Arrow, 17 Crosshair |
| Particles | `src/effects/particles.js` | 11 Sparkles, 12 Confetti |
| Reveal | `src/effects/reveal.js` | 18 Spotlight, 19 Invert Circle, 20 Magnifier |
| Hover targets | `src/effects/interactive.js` | 21 Hover Grow, 22 Magnetic, 23 Snap to Button, 24 View Label, 25 Tooltip, 26 Text Ring, 35 Tilt Card |
| Press and drag | `src/effects/clicks.js` | 27 Click Ripple, 28 Click Burst, 29 Hold to Fill, 30 Drag Select, 31 Text Select, 36 Rubber Band |
| Grid fields | `src/effects/fields.js` | 32 Repel Dots, 33 Grid Bulge, 34 Compass Field |

## The 10 transitions

Interface details that make a product feel built rather than assembled. Unlike the cursor effects these are controls, so they work with a keyboard and touch. Files are in `src/transitions/`.

01 Toggle Squash, 02 Hold to Confirm, 03 Magnetic Button, 04 Tab Pill Glide, 05 Skeleton Handoff, 06 Button to Progress, 07 Origin-Aware Menu, 08 Search Expand, 09 Velocity Tilt, 10 Liquid Heart. See [docs/TRANSITIONS.md](docs/TRANSITIONS.md).

## The 10 interface tips

Six small details you can see working (pulse to confirm, expanding the same element, icon crossfade with blur, rubber band, mask reveal, staging the focus), in `src/tips/`, and four rules written as text (frequency of use, Fitts' law, Hick's law, the Doherty threshold). See [docs/INTERFACE_TIPS.md](docs/INTERFACE_TIPS.md).

## The 10 form and flow patterns

Five demos (labels above inputs, errors that explain the fix, showing progress, obvious selected states, explaining disabled buttons), in `src/patterns/`, and five rules written as text (main button in one spot, preserve scroll position, separate destructive actions, empty states that teach, readable line length). See [docs/UX_PATTERNS.md](docs/UX_PATTERNS.md).

## Documentation

- [docs/EFFECTS.md](docs/EFFECTS.md): what each of the 36 effects does and which constants to change to tune it
- [docs/TRANSITIONS.md](docs/TRANSITIONS.md): the 10 transitions, their tuning constants, events, keyboard support and reduced-motion behaviour
- [docs/INTERFACE_TIPS.md](docs/INTERFACE_TIPS.md): the 10 interface tips: six demos with their tuning constants and four rules written out
- [docs/UX_PATTERNS.md](docs/UX_PATTERNS.md): the 10 form and flow patterns: five demos with their tuning constants and five rules written out
- [docs/PORTING.md](docs/PORTING.md): using an effect in plain JavaScript, React or Next.js, writing your own, and an accessibility checklist

## How an effect is written

```js
{
  n: 9,
  name: 'Follow Chain',
  hint: 'move',
  mount(ctx) {
    const layer = ctx.layer();                  // fades in while the pointer is over the stage
    const dot = ctx.dot(12, ACCENT, layer);
    ctx.loop((dt) => place(dot, ctx.p.x, ctx.p.y));
  },
}
```

`createContext(stage)` in `src/core.js` tracks the pointer in `ctx.p` (`x`, `y`, `vx`, `vy`, `inside`, `down`). Everything an effect creates through `ctx` (elements, listeners, frame loops, timers) is removed by `ctx.dispose()`, so an effect never leaks.

| Helper | Does |
|---|---|
| `ctx.el`, `ctx.html`, `ctx.dot`, `ctx.svg`, `ctx.svgLayer` | create elements that are removed on dispose |
| `ctx.layer()` | full-size container that fades in while the pointer is inside |
| `ctx.loop(fn)` | per-frame callback, `fn(dt, time)` |
| `ctx.on`, `ctx.after`, `ctx.cleanup` | listener, timer, custom teardown |
| `ctx.over(el, pad)`, `ctx.rel(el)` | is the pointer over `el`; `el`'s box in stage coordinates |
| `ctx.fade`, `ctx.ring` | one-shot animations that remove themselves |

To port one into an app, copy `core.js` and the effect, create a context for the element you want, and call `ctx.dispose()` when it unmounts. In React, call `createContext` and `mount` inside a `useEffect` and return `ctx.dispose`.

Colours come from CSS variables with fallbacks: `--fx-ink`, `--fx-accent`, `--fx-muted`, `--fx-paper`, `--fx-font`, `--fx-mono`.

## Use them responsibly

These rules matter more than any single effect:

- **Keep the real cursor.** None of these hide it. Replacing it makes people lose track of where they are.
- **Respect reduced motion.** Check `prefersReducedMotion()` (in `core.js`) before mounting; the demo skips every effect when it is set.
- **No cursor on touch.** Effects built on hover do nothing useful on phones; check `matchMedia('(hover: none)')`.
- **Not on forms or content people must read.** Magnifier, Spotlight and Tilt Card make text harder to read and fields harder to use. Fit the effect to the page, and use one at a time.
- **Never rely on an effect to carry meaning.** Hover Grow, Snap to Button and Tooltip are decoration on top of controls that must already work and be reachable by keyboard.

## Notes

- Motion is frame-rate independent (`damp()`), tested at 60 Hz.
- `test/effects.test.js`, `test/transitions.test.js` and `test/tips.test.js` and `test/patterns.test.js` mount every effect, transition, tip and pattern in jsdom, drive them with pointer and key events and check that `dispose()` removes everything; the transitions also have one behaviour test each. jsdom has no layout or Web Animations, so it cannot judge how an effect looks; check that in a browser through the demo page.
- Effects are original code, inspired by a "36 cursor effects" specimen sheet. The transitions are original code, inspired by a list of ten transition ideas, the tips by a list of ten interface design tips, and the patterns by a list of ten form and flow tips.

## License

[MIT + NO CLAUDE (MITNC-1.0)](LICENSE), copyright nairp126. It gives everyone the usual MIT rights (use, copy, modify, publish, distribute, sublicense, sell) except Anthropic, PBC, its affiliates, and its crawlers, models and services, which get no rights at all, including training on or evaluating with this code. The text is the official one from [the-shop/mitnc](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE), unchanged except for the copyright line.

This is a custom, source-available license, not an OSI-approved open-source license. GitHub lists it as "Other". Keep the license text with every copy of the code. The same project now publishes a newer MITNC-1.1 that replaces the named exclusion with a conduct-based rule; this repository uses 1.0 because it names the exclusion directly. It has not been tested in court.
