import { ACCENT, INK } from '../core.js';
import { FONT, buttonCss, calm, fillBox, live, row } from './ui.js';

const DRAIN_S = 0.25; // how long the bar takes to empty when you let go early

/**
 * Press and hold; let go early and the fill drains back. For actions that cannot be undone.
 * Dispatches `fx:hold-confirmed` on the stage when the hold completes. Hold Enter or Space works too.
 * `mount(ctx, { holdMs })` changes the hold time (default 1000).
 */
export const holdConfirm = {
  n: 2,
  name: 'Hold to Confirm',
  hint: 'press and hold',
  mount(ctx, { holdMs = 1000 } = {}) {
    const r = row(ctx);
    const btn = live(
      ctx,
      'button',
      buttonCss({
        width: '172px',
        background: '#fff',
        color: INK,
        border: `1.5px solid ${INK}`,
        overflow: 'hidden',
        touchAction: 'none',
        padding: '0',
      }),
      r,
    );
    btn.type = 'button';
    const fill = ctx.el(
      'span',
      { width: '100%', height: '100%', background: ACCENT, transformOrigin: '0 50%', transform: 'scaleX(0)' },
      btn,
    );
    const base = ctx.el('span', { ...fillBox, font: `600 13px/1 ${FONT}` }, btn, 'Hold to delete');
    // The same label again in white, revealed exactly as far as the fill has reached.
    const top = ctx.el('span', { ...fillBox, font: `600 13px/1 ${FONT}`, color: '#fff', clipPath: 'inset(0 100% 0 0)' }, btn, 'Hold to delete');
    top.setAttribute('aria-hidden', 'true');

    let p = 0;
    let holding = false;
    let fired = false;
    const setLabel = (t) => {
      base.textContent = t;
      top.textContent = t;
    };
    const paint = () => {
      fill.style.transform = `scaleX(${p})`;
      top.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
    };
    const start = () => {
      if (!fired) holding = true;
    };
    const stop = () => {
      holding = false;
      if (calm() && !fired) {
        p = 0;
        paint();
      }
    };

    ctx.on(btn, 'pointerdown', (e) => e.button === 0 && start());
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) ctx.on(btn, t, stop);
    ctx.on(btn, 'contextmenu', (e) => e.preventDefault());
    ctx.on(btn, 'keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        start();
      }
    });
    ctx.on(btn, 'keyup', (e) => (e.key === 'Enter' || e.key === ' ') && stop());

    ctx.loop((dt) => {
      if (fired) return;
      p = holding ? Math.min(1, p + (dt * 1000) / holdMs) : Math.max(0, p - dt / DRAIN_S);
      paint();
      if (p >= 1) {
        fired = true;
        holding = false;
        setLabel('Deleted');
        ctx.stage.dispatchEvent(new CustomEvent('fx:hold-confirmed'));
        ctx.after(1400, () => {
          fired = false;
          p = 0;
          setLabel('Hold to delete');
          paint();
        });
      }
    });
  },
};
