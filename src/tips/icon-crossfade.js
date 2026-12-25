import { INK } from '../core.js';
import { easeOut, live, ms, row } from '../transitions/ui.js';

const SHOW_MS = 1600;
const svg = (body) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" style="display:block" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const COPY = svg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>');
const CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7"/>');

/**
 * "A hard swap looks like a glitch, a blur looks like a morph." Two icons sit on top of each other; the one leaving
 * shrinks and blurs while the one arriving grows in from a blur. Dispatches `fx:copied`.
 */
export const iconCrossfade = {
  n: 3,
  name: 'Icon Crossfade with Blur',
  hint: 'click to copy',
  mount(ctx) {
    const r = row(ctx);
    const btn = live(
      ctx,
      'button',
      { width: '48px', height: '48px', border: `1.5px solid ${INK}`, borderRadius: '12px', background: '#fff', color: INK, cursor: 'pointer', padding: '0' },
      r,
    );
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Copy');
    const layer = (markup) => {
      const e = ctx.el('span', { left: '0', top: '0', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: ['opacity', 'transform', 'filter'].map((p) => `${p} ${ms(220)}ms ${easeOut}`).join(', ') }, btn);
      e.innerHTML = markup;
      e.setAttribute('aria-hidden', 'true');
      return e;
    };
    const copy = layer(COPY);
    const check = layer(CHECK);
    const set = (el, on) => {
      el.style.opacity = on ? '1' : '0';
      el.style.transform = on ? 'scale(1)' : 'scale(0.25)';
      el.style.filter = on ? 'blur(0px)' : 'blur(4px)';
    };
    const show = (copied) => {
      set(copy, !copied);
      set(check, copied);
      btn.setAttribute('aria-label', copied ? 'Copied' : 'Copy');
    };
    show(false);
    ctx.on(btn, 'click', () => {
      show(true);
      ctx.stage.dispatchEvent(new CustomEvent('fx:copied'));
      ctx.after(SHOW_MS, () => show(false));
    });
  },
};
