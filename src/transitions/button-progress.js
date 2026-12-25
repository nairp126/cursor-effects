import { ACCENT, INK } from '../core.js';
import { FONT, buttonCss, calm, fillBox, live, ms, row } from './ui.js';

const W = 168;
const H = 42;
const BAR_H = 10;
const RUN_MS = 1800;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * The button itself becomes the progress bar: it thins out, fills, then grows back into a button that says Done.
 * Progress is simulated here. In a real upload, set `progress` from the upload's own events.
 * Dispatches `fx:progress-done` on the stage.
 */
export const buttonProgress = {
  n: 6,
  name: 'Button to Progress',
  hint: 'click',
  mount(ctx) {
    const r = row(ctx);
    const btn = live(
      ctx,
      'button',
      buttonCss({
        width: `${W}px`,
        height: `${H}px`,
        padding: '0',
        overflow: 'hidden',
        transition: `height ${ms(260)}ms ${EASE}, border-radius ${ms(260)}ms ${EASE}, background ${ms(260)}ms`,
      }),
      r,
    );
    btn.type = 'button';
    const fill = ctx.el('span', { width: '100%', height: '100%', background: ACCENT, transformOrigin: '0 50%', transform: 'scaleX(0)' }, btn);
    const label = ctx.el('span', { ...fillBox, font: `600 13px/1 ${FONT}`, transition: `opacity ${ms(160)}ms` }, btn, 'Upload report');

    let state = 'idle'; // idle | running | done
    let started = 0;
    btn.setAttribute('aria-busy', 'false');
    const set = (next) => {
      state = next;
      btn.setAttribute('aria-busy', String(next === 'running'));
      if (next === 'running') {
        btn.style.height = `${BAR_H}px`;
        btn.style.borderRadius = `${BAR_H}px`;
        btn.style.background = `color-mix(in srgb, ${INK} 14%, transparent)`;
        label.style.opacity = '0';
      } else {
        btn.style.height = `${H}px`;
        btn.style.borderRadius = '10px';
        btn.style.background = INK;
        label.style.opacity = '1';
        label.textContent = next === 'done' ? 'Done' : 'Upload report';
        fill.style.transform = 'scaleX(0)';
      }
    };

    ctx.on(btn, 'click', () => {
      if (state !== 'idle') return;
      started = performance.now();
      set('running');
    });
    ctx.loop((dt, now) => {
      if (state !== 'running') return;
      const t = calm() ? 1 : Math.min(1, (now - started) / RUN_MS);
      fill.style.transform = `scaleX(${t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2})`;
      if (t >= 1) {
        set('done');
        ctx.stage.dispatchEvent(new CustomEvent('fx:progress-done'));
        ctx.after(1400, () => set('idle'));
      }
    });
  },
};
