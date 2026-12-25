import { clamp, damp } from '../core.js';
import { buttonCss, calm, live, row } from './ui.js';

const REACH = 110; // px from the button's centre inside which it starts to lean
const PULL = 0.28; // how much of the distance to the cursor the button follows
const MAX = 14; // the most the button moves, in px
const LABEL_EXTRA = 0.8; // the label moves this much further than the button

/** The button leans toward the cursor and its label leans further, so it feels loose inside the button. */
export const magneticButton = {
  n: 3,
  name: 'Magnetic Button',
  hint: 'move near it',
  mount(ctx) {
    const r = row(ctx);
    // The button moves, so we measure its still wrapper, not the button itself.
    const zone = ctx.el('div', { position: 'relative' }, r);
    const btn = live(ctx, 'button', buttonCss({ width: '150px', height: '46px', borderRadius: '23px', willChange: 'transform' }), zone);
    btn.type = 'button';
    const label = ctx.el('span', { position: 'relative', display: 'inline-block', willChange: 'transform' }, btn, 'Get a demo');

    let x = 0;
    let y = 0;
    ctx.loop((dt) => {
      let tx = 0;
      let ty = 0;
      if (ctx.p.inside && !calm()) {
        const c = ctx.rel(zone);
        const dx = ctx.p.x - c.cx;
        const dy = ctx.p.y - c.cy;
        if (Math.hypot(dx, dy) < REACH) {
          tx = clamp(dx * PULL, -MAX, MAX);
          ty = clamp(dy * PULL, -MAX, MAX);
        }
      }
      const k = damp(0.16, dt);
      x += (tx - x) * k;
      y += (ty - y) * k;
      btn.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      label.style.transform = `translate(${(x * LABEL_EXTRA).toFixed(2)}px, ${(y * LABEL_EXTRA).toFixed(2)}px)`;
    });
  },
};
