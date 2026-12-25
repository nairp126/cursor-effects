# Transitions

Ten small interface transitions, each one a module in `src/transitions/`, registered in `src/transitions/index.js`. Numbers match the demo page (`npm start`, then open `/transitions.html`).

They use the same `createContext` as the cursor effects, so each is `{ n, name, hint, mount(ctx) }` and `ctx.dispose()` removes everything it made. The difference: **cursor effects are decoration, these are controls.** They are real `<button>`, `<input>` and `role="…"` elements, so they work with a keyboard and a screen reader, and they keep working on touch.

"Tune" lists the constants at the top of each file.

| # | Transition | What it does | Tune |
|---|---|---|---|
| 01 | Toggle Squash | The knob stretches as it slides, then lands round. A `role="switch"` button. | `STRETCH` (extra width mid-slide), `W`, `K` |
| 02 | Hold to Confirm | Press and hold to confirm; let go early and the fill drains back. For actions that cannot be undone. | `mount(ctx, { holdMs })` hold time; `DRAIN_S` |
| 03 | Magnetic Button | The button leans toward the cursor and its label leans further. | `REACH`, `PULL`, `MAX`, `LABEL_EXTRA` |
| 04 | Tab Pill Glide | The pill's leading edge moves first and the trailing edge catches up, so it stretches as it travels. | the two durations in `select()` (170 / 340 ms) |
| 05 | Skeleton Handoff | The loading shimmer becomes the edge that wipes the skeleton away and the content in. No hard swap. | `LOADING_MS`, `REVEAL_SPEED`, `SOFT`, `SHIMMER_PERIOD` |
| 06 | Button to Progress | The button thins into a progress bar, fills, then grows back into a button that says Done. | `RUN_MS`, `BAR_H`, `W` |
| 07 | Origin-Aware Menu | The menu grows from the button that opened it (`transform-origin` follows the button), not from nowhere. | `MENU_W`; scale and duration in `open()` |
| 08 | Search Expand | The magnifier unrolls into a text field while the icon slides to the left edge. | `SIZE`, `OPEN_W`, the 300 ms transitions |
| 09 | Velocity Tilt | The bubble swings with how fast you drag it, through a spring that overshoots and settles. | `TILT_PER_PX_S`, `MAX_DEG`, `SPRING`, `DAMPING`, `FOLLOW`, `HOME` |
| 10 | Liquid Heart | The heart fills like a glass: the level springs past full and back, and the surface sloshes. | `SLOSH_DECAY`, `SETTLED_RIPPLE`; spring constants in the loop |

## Events

Some transitions tell the page when they finish, as `CustomEvent`s on the stage element: `fx:hold-confirmed` (02), `fx:loaded` (05) and `fx:progress-done` (06).

```js
stage.addEventListener('fx:hold-confirmed', () => deleteTheThing());
```

In a real app, do the real work in your own handler and treat these events as the stand-in. The progress in 06 is simulated; drive the `scaleX` of its fill from your upload's progress event instead.

## Reduced motion and keyboards

Unlike the cursor effects, these are not switched off when the system asks for reduced motion, because they are controls people need to use. Each one checks `prefersReducedMotion()` and jumps straight to its end state: durations become 0, springs and the slosh are skipped, the magnetic pull and velocity tilt do nothing.

| # | Keyboard |
|---|---|
| 01 | Tab to focus, Space or Enter to toggle |
| 02 | Hold Enter or Space (key repeat is ignored) |
| 04 | Arrow keys move between tabs; Tab moves out |
| 05 | Enter or Space reloads |
| 07 | Enter opens; Escape closes and returns focus to the button |
| 08 | Enter opens and focuses the field; Escape closes |
| 10 | Space or Enter toggles; `aria-pressed` reflects the state |

03 and 09 are pointer-driven by nature. Neither one is needed to reach a function, so a keyboard user loses nothing.

## Using one in your app

Same as a cursor effect: copy `src/core.js`, `src/transitions/ui.js` and the transition you want, make a context for the element it should live in, and call `ctx.dispose()` when it unmounts.

```js
import { createContext } from './core.js';
import { toggleSquash } from './transitions/toggle-squash.js';

const ctx = createContext(document.querySelector('#where'));
toggleSquash.mount(ctx);
// later: ctx.dispose();
```

The transitions build their own markup inside the stage, so for production use treat them as worked examples: lift the animation technique (the keyframes, the separate left/right transitions, the spring) onto your own components rather than mounting the demo markup.

## A note on 02, Hold to Confirm

A hold is a safeguard for actions that cannot be undone, such as revoking an API key. Do not use it for routine confirmations: it is friction. People who cannot hold a press (switch users, some screen reader users) need another way: the Shunya dashboard version, for example, also confirms on a second activation of the button within five seconds. The demo here keeps to the hold so it stays simple.
