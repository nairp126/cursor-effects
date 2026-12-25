import { ACCENT, INK, MUTED } from '../core.js';
import { FONT, buttonCss, live, ms, row, srOnly } from '../transitions/ui.js';

const STEPS = ['Details', 'Payment', 'Review'];

/** The line that says where you are, for the eye and for a screen reader. */
export const stepLine = (i, steps = STEPS) => `Step ${i + 1} of ${steps.length}: ${steps[i]}`;

/**
 * "Show progress in a multi-step flow: step two of three reduces drop-off anxiety." The line says which step, a bar
 * shows how far, and Back and Next never move, so the main button is always in the same place under the thumb.
 * Dispatches `fx:finished` after the last step.
 */
export const progressSteps = {
  n: 5,
  name: 'Show Progress',
  hint: 'click next',
  mount(ctx) {
    const r = row(ctx);
    const card = ctx.el('div', { position: 'static', width: '84%', height: '132px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, r);
    const top = ctx.el('div', { position: 'static' }, card);
    const line = ctx.el('div', { position: 'static', font: `700 13px/1.2 ${FONT}`, color: INK, marginBottom: '8px' }, top);
    line.setAttribute('role', 'status');
    const bar = ctx.el('div', { position: 'static', display: 'flex', gap: '4px' }, top);
    const segs = STEPS.map(() => ctx.el('div', { position: 'static', flex: '1', height: '5px', borderRadius: '3px', background: '#d8d0c1', transition: `background ${ms(250)}ms` }, bar));
    const body = ctx.el('div', { position: 'static', display: 'grid', gap: '5px', marginTop: '10px' }, top);
    for (const w of ['90%', '70%']) ctx.el('div', { position: 'static', height: '7px', width: w, borderRadius: '4px', background: '#e8e1d2' }, body);

    const foot = ctx.el('div', { position: 'static', display: 'flex', justifyContent: 'space-between' }, card);
    foot.style.pointerEvents = 'auto';
    const back = live(ctx, 'button', buttonCss({ height: '32px', padding: '0 14px', font: `600 12px/1 ${FONT}`, background: 'transparent', color: INK, border: `1.5px solid ${INK}` }), foot, 'Back');
    const next = live(ctx, 'button', buttonCss({ height: '32px', padding: '0 14px', font: `600 12px/1 ${FONT}` }), foot, 'Next');
    back.type = next.type = 'button';

    let i = 0;
    const show = () => {
      line.textContent = stepLine(i);
      segs.forEach((s, k) => (s.style.background = k <= i ? ACCENT : '#d8d0c1'));
      back.setAttribute('aria-disabled', String(i === 0));
      back.style.opacity = i === 0 ? '0.4' : '1';
      next.textContent = i === STEPS.length - 1 ? 'Finish' : 'Next';
    };
    ctx.on(back, 'click', () => {
      if (i === 0) return;
      i -= 1;
      show();
    });
    ctx.on(next, 'click', () => {
      if (i === STEPS.length - 1) {
        ctx.stage.dispatchEvent(new CustomEvent('fx:finished'));
        i = 0;
      } else {
        i += 1;
      }
      show();
    });
    show();
  },
};
