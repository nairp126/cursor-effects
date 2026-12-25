import { ACCENT, INK, WASH } from '../core.js';
import { animate, buttonCss, easeOut, live, ms, row, srOnly } from '../transitions/ui.js';

const SHOW_MS = 2000; // how long "Saved" stays before the button goes back
const CHECK = 16;

/**
 * "Don't just say saved, make them feel it." The label changes, a check draws itself in and the button pulses once.
 * Dispatches `fx:saved` on the stage. A screen reader hears "Saved" through a status region.
 */
export const pulseConfirm = {
  n: 1,
  name: 'Pulse to Confirm',
  hint: 'click save',
  mount(ctx) {
    const r = row(ctx);
    const btn = live(
      ctx,
      'button',
      buttonCss({
        width: '128px',
        padding: '0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: `background ${ms(200)}ms`,
      }),
      r,
    );
    btn.type = 'button';
    const mark = ctx.svg(
      'svg',
      { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      btn,
    );
    Object.assign(mark.style, {
      width: '0px',
      height: `${CHECK}px`,
      marginRight: '0px',
      flex: 'none',
      transition: `width ${ms(220)}ms ${easeOut}, margin-right ${ms(220)}ms ${easeOut}`,
    });
    const tick = ctx.svg('path', { d: 'M5 12.5l4.5 4.5L19 7', pathLength: 1 }, mark);
    Object.assign(tick.style, {
      strokeDasharray: '1',
      strokeDashoffset: '1',
      transition: `stroke-dashoffset ${ms(320)}ms ${easeOut} ${ms(120)}ms`,
    });
    const label = ctx.el('span', { position: 'static' }, btn, 'Save');
    const status = ctx.el('div', srOnly, r);
    status.setAttribute('role', 'status');

    let saved = false;
    const show = (on) => {
      saved = on;
      label.textContent = on ? 'Saved' : 'Save';
      mark.style.width = on ? `${CHECK}px` : '0px';
      mark.style.marginRight = on ? '8px' : '0px';
      tick.style.strokeDashoffset = on ? '0' : '1';
      btn.style.background = on ? ACCENT : INK;
      btn.setAttribute('aria-disabled', String(on));
      status.textContent = on ? 'Saved' : '';
    };
    ctx.on(btn, 'click', () => {
      if (saved) return;
      show(true);
      animate(
        btn,
        [
          { transform: 'scale(1)', boxShadow: `0 0 0 0 ${WASH}` },
          { transform: 'scale(1.07)', boxShadow: `0 0 0 10px transparent`, offset: 0.4 },
          { transform: 'scale(1)', boxShadow: '0 0 0 0 transparent' },
        ],
        { duration: 520, easing: easeOut },
      );
      ctx.stage.dispatchEvent(new CustomEvent('fx:saved'));
      ctx.after(SHOW_MS, () => show(false));
    });
  },
};
