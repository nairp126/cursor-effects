import { INK } from '../core.js';
import { FONT, calm, live, ms, row } from './ui.js';

const NAMES = ['Jobs', 'Certs', 'Audit'];
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

/**
 * The pill's leading edge moves first and the trailing edge catches up, so it stretches as it travels.
 * Left and right are animated separately with different durations. Arrow keys move between tabs.
 */
export const tabGlide = {
  n: 4,
  name: 'Tab Pill Glide',
  hint: 'click a tab',
  mount(ctx) {
    const r = row(ctx);
    const bar = live(
      ctx,
      'div',
      {
        display: 'flex',
        padding: '4px',
        borderRadius: '12px',
        background: 'color-mix(in srgb, var(--fx-ink, #17212B) 8%, transparent)',
      },
      r,
    );
    bar.setAttribute('role', 'tablist');
    const pill = ctx.el(
      'span',
      { top: '4px', bottom: '4px', borderRadius: '9px', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.18)' },
      bar,
    );
    const tabs = NAMES.map((name) => {
      const t = live(
        ctx,
        'button',
        { border: '0', background: 'transparent', color: INK, font: `600 12px/1 ${FONT}`, padding: '9px 13px', cursor: 'pointer' },
        bar,
        name,
      );
      t.type = 'button';
      t.setAttribute('role', 'tab');
      return t;
    });

    let cur = -1;
    const select = (i, animated = true) => {
      const t = tabs[i];
      const left = t.offsetLeft;
      const right = bar.clientWidth - (left + t.offsetWidth);
      const movingRight = i > cur;
      const lead = `${ms(170)}ms`;
      const trail = `${ms(340)}ms`;
      // The edge the pill is moving toward is the fast one.
      pill.style.transition = animated && !calm() ? `left ${movingRight ? trail : lead} ${EASE}, right ${movingRight ? lead : trail} ${EASE}` : 'none';
      pill.style.left = `${left}px`;
      pill.style.right = `${right}px`;
      tabs.forEach((x, j) => {
        x.setAttribute('aria-selected', String(j === i));
        x.tabIndex = j === i ? 0 : -1;
      });
      cur = i;
    };

    tabs.forEach((t, i) => ctx.on(t, 'click', () => select(i)));
    ctx.on(bar, 'keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = (cur + step + tabs.length) % tabs.length;
      select(next);
      tabs[next].focus();
    });
    select(0, false);
  },
};
