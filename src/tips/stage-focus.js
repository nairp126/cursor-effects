import { INK, MUTED } from '../core.js';
import { FONT, buttonCss, easeOut, live, ms, row } from '../transitions/ui.js';

const FADE_MS = 220;

/**
 * "If everything is loud, nothing is: dim the rest." Opening the dialog dims everything behind it, so the one thing
 * you are meant to answer is the one thing that stands out. Focus moves into the field and returns to the button
 * afterwards; Escape and a click on the dimmed area cancel. Dispatches `fx:renamed` with the new name.
 */
export const stageFocus = {
  n: 6,
  name: 'Stage the Focus',
  hint: 'click rename',
  mount(ctx) {
    // A busy page behind: the thing to dim.
    const busy = ctx.el('div', { left: '0', top: '0', width: '100%', height: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', padding: '12px' });
    for (let i = 0; i < 6; i++) ctx.el('div', { position: 'static', borderRadius: '8px', background: i % 2 ? '#e4dccb' : '#fff', border: '1px solid #d8d0c1' }, busy);
    const r = row(ctx);
    const open = live(ctx, 'button', buttonCss({ height: '34px', padding: '0 14px', font: `600 12px/1 ${FONT}` }), r, 'Rename project');
    open.type = 'button';

    const scrim = ctx.el('div', { left: '0', top: '0', width: '100%', height: '100%', background: INK, opacity: '0', transition: `opacity ${ms(FADE_MS)}ms ${easeOut}`, pointerEvents: 'none' });
    const dialog = live(
      ctx,
      'div',
      { position: 'absolute', left: '50%', top: '50%', width: '82%', padding: '14px', borderRadius: '12px', background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.25)', opacity: '0', visibility: 'hidden', transform: 'translate(-50%, -46%) scale(0.96)', transition: `opacity ${ms(FADE_MS)}ms ${easeOut}, transform ${ms(FADE_MS)}ms ${easeOut}` },
      ctx.stage,
    );
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', 'Rename project');
    ctx.el('div', { position: 'static', font: `700 13px/1.2 ${FONT}`, color: INK, marginBottom: '8px' }, dialog, 'Rename project');
    const field = live(ctx, 'input', { width: '100%', height: '32px', border: `1.5px solid ${INK}`, borderRadius: '8px', padding: '0 10px', font: `500 13px/1 ${FONT}`, marginBottom: '10px', boxSizing: 'border-box' }, dialog);
    field.value = 'Q4 wipe batch';
    field.setAttribute('aria-label', 'Project name');
    const buttons = ctx.el('div', { position: 'static', display: 'flex', gap: '8px', justifyContent: 'flex-end' }, dialog);
    buttons.style.pointerEvents = 'auto';
    const cancel = live(ctx, 'button', buttonCss({ height: '30px', padding: '0 12px', font: `600 12px/1 ${FONT}`, background: 'transparent', color: MUTED }), buttons, 'Cancel');
    const save = live(ctx, 'button', buttonCss({ height: '30px', padding: '0 12px', font: `600 12px/1 ${FONT}` }), buttons, 'Save');
    cancel.type = save.type = 'button';

    let isOpen = false;
    const show = (on, saved = false) => {
      isOpen = on;
      scrim.style.opacity = on ? '0.5' : '0';
      scrim.style.pointerEvents = on ? 'auto' : 'none';
      dialog.style.opacity = on ? '1' : '0';
      dialog.style.transform = on ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -46%) scale(0.96)';
      if (on) {
        dialog.style.visibility = 'visible';
        field.focus();
        field.select?.();
      } else {
        // Keep it out of the tab order once it has faded.
        ctx.after(ms(FADE_MS), () => !isOpen && (dialog.style.visibility = 'hidden'));
        open.focus();
        if (saved) ctx.stage.dispatchEvent(new CustomEvent('fx:renamed', { detail: field.value }));
      }
    };
    ctx.on(open, 'click', () => show(true));
    ctx.on(cancel, 'click', () => show(false));
    ctx.on(save, 'click', () => show(false, true));
    ctx.on(scrim, 'click', () => show(false));
    ctx.on(ctx.stage, 'keydown', (e) => e.key === 'Escape' && isOpen && show(false));
  },
};
