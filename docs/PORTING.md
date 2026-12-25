# Using an effect in another project

An effect needs two files: `src/core.js` and the effect's own module. There is nothing to install.

## Plain JavaScript

```html
<div id="stage" style="position: relative; height: 240px; overflow: hidden; touch-action: none"></div>
<script type="module">
  import { createContext, prefersReducedMotion } from './core.js';
  import { trails } from './effects/trails.js';

  if (!prefersReducedMotion()) {
    const stage = document.getElementById('stage');
    const ctx = createContext(stage);
    trails.find((e) => e.name === 'Dot Trail').mount(ctx);
    // Later, to remove the effect and everything it created:
    // ctx.dispose();
  }
</script>
```

The stage needs `position: relative` (effects position themselves inside it) and `overflow: hidden`. Add `touch-action: none` if the effect should respond to dragging on touch screens.

## React

```jsx
import { useEffect, useRef } from 'react';
import { createContext, prefersReducedMotion } from './core.js';
import { trails } from './effects/trails.js';

export function DotTrailStage() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = createContext(ref.current);
    trails.find((e) => e.name === 'Dot Trail').mount(ctx);
    return ctx.dispose; // runs on unmount
  }, []);
  return <div ref={ref} style={{ position: 'relative', height: 240, overflow: 'hidden' }} />;
}
```

Next.js and other server renderers: effects touch `document` and `window`, so mount them only inside `useEffect` (client side), as above. Do not import them in server code that runs `createContext`.

## Making the whole page the stage

Pass `document.body` (or any wrapper) to `createContext`. The pointer is then tracked across that element, and `ctx.p.x` and `ctx.p.y` are relative to it. Give the wrapper `position: relative`. For effects that cover the page, add `pointer-events: none` to anything an effect creates; `ctx.el` already does this by default.

## Reacting to an effect

Hold to Fill dispatches a `fx:hold-complete` event on the stage. Effects do not otherwise emit events. Read `ctx.p` (`x`, `y`, `vx`, `vy`, `inside`, `down`) if you want to drive your own behaviour from the same pointer state.

## Writing your own

An effect is an object with `mount(ctx)`. Build everything through `ctx` so `dispose()` can remove it:

```js
export const myEffect = {
  n: 99,
  name: 'My Effect',
  hint: 'move',
  mount(ctx) {
    const layer = ctx.layer();                      // hidden until the pointer is inside
    const dot = ctx.dot(10, 'tomato', layer);
    ctx.loop((dt) => place(dot, ctx.p.x, ctx.p.y)); // runs every frame
    ctx.on(ctx.stage, 'pointerdown', () => ctx.ring(ctx.p.x, ctx.p.y));
  },
};
```

Rules that keep an effect safe:

- Create elements with `ctx.el`, `ctx.html`, `ctx.dot`, `ctx.svg` or `ctx.svgLayer`, never `document.createElement` plus `appendChild`, or `dispose()` will leave them behind.
- Add listeners with `ctx.on`, timers with `ctx.after`, and frame callbacks with `ctx.loop`. For anything else, register teardown with `ctx.cleanup(fn)`.
- Use `dt` from `ctx.loop` for motion, with `damp(k, dt)` for easing, so speed does not depend on the display's refresh rate.
- To add it to this library, put it in a group file and register it in `src/effects/index.js`. The registry test expects exactly the numbers 1 to 36, so update that test when you add a thirty-seventh.

## Accessibility checklist

Before shipping any effect to real users:

- [ ] The real cursor is still visible.
- [ ] Nothing important depends on the effect (it is decoration over working, keyboard-reachable controls).
- [ ] It is off when `prefers-reduced-motion: reduce` is set.
- [ ] It does nothing, or something harmless, on touch devices.
- [ ] It does not make text or form fields harder to read or use.
- [ ] Frame time stays low on a mid-range laptop with the stage at its real size.
