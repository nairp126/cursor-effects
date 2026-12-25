import { ACCENT, MUTED } from '../core.js';
import { animate, easeOut, live, ms, row } from './ui.js';

const W = 64; // track
const H = 34;
const K = 26; // knob
const PAD = 4;
const STRETCH = 16; // how much wider the knob gets mid-slide

/** The knob stretches as it slides, then lands round. A real `<button role="switch">`, so the keyboard works. */
export const toggleSquash = {
  n: 1,
  name: 'Toggle Squash',
  hint: 'click',
  mount(ctx) {
    const r = row(ctx);
    const sw = live(
      ctx,
      'button',
      {
        width: `${W}px`,
        height: `${H}px`,
        border: '0',
        padding: '0',
        borderRadius: `${H}px`,
        cursor: 'pointer',
        background: MUTED,
        transition: `background ${ms(220)}ms`,
      },
      r,
    );
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', 'false');
    sw.setAttribute('aria-label', 'Demo switch');
    const knob = ctx.el(
      'span',
      {
        left: `${PAD}px`,
        top: `${PAD}px`,
        width: `${K}px`,
        height: `${K}px`,
        borderRadius: '999px',
        background: '#fff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      },
      sw,
    );

    const restAt = (isOn) => (isOn ? W - PAD - K : PAD);
    let on = false;
    ctx.on(sw, 'click', () => {
      on = !on;
      const from = restAt(!on);
      const to = restAt(on);
      const d = to - from;
      sw.setAttribute('aria-checked', String(on));
      sw.style.background = on ? ACCENT : MUTED;
      knob.style.left = `${to}px`; // the end state is set first; the animation only decorates the trip
      // Mid-slide the knob is wider, and its leading edge is ahead of its trailing edge.
      animate(
        knob,
        [
          { left: `${from}px`, width: `${K}px` },
          { left: `${from + d * 0.5 - (d < 0 ? STRETCH : 0)}px`, width: `${K + STRETCH}px`, offset: 0.45 },
          { left: `${to}px`, width: `${K}px` },
        ],
        { duration: 340, easing: easeOut },
      );
    });
  },
};
