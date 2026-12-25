import { INK, MUTED, uniqueId } from '../core.js';
import { FONT, buttonCss, live, row } from '../transitions/ui.js';

/**
 * "Explain disabled buttons: show why they cannot continue just yet." Continue is held back until the terms are
 * ticked, and the reason sits right under it, in words, until it no longer applies. The button uses `aria-disabled`
 * and not `disabled`, so it can still be focused and a screen reader reads the reason. Pressing it while held back
 * moves you to the box that unlocks it. Dispatches `fx:continued`.
 */
export const explainDisabled = {
  n: 9,
  name: 'Explain Disabled Buttons',
  hint: 'try Continue first',
  mount(ctx) {
    const r = row(ctx, { flexDirection: 'column', gap: '8px' });
    const id = uniqueId('terms');
    const line = ctx.el('div', { position: 'static', display: 'flex', alignItems: 'center', gap: '8px' }, r);
    line.style.pointerEvents = 'auto';
    const box = live(ctx, 'input', { position: 'static', width: '16px', height: '16px', margin: '0', accentColor: INK }, line);
    box.type = 'checkbox';
    box.id = id;
    const label = live(ctx, 'label', { position: 'static', font: `500 12px/1 ${FONT}`, color: INK }, line, 'I accept the terms');
    label.htmlFor = id;
    const btn = live(ctx, 'button', buttonCss({ width: '150px' }), r, 'Continue');
    btn.type = 'button';
    const hint = ctx.el('div', { position: 'static', minHeight: '14px', font: `500 11px/1.3 ${FONT}`, color: MUTED }, r);
    hint.id = `${id}-why`;
    btn.setAttribute('aria-describedby', hint.id);

    const show = () => {
      const held = !box.checked;
      btn.setAttribute('aria-disabled', String(held));
      btn.style.opacity = held ? '0.45' : '1';
      btn.style.cursor = held ? 'not-allowed' : 'pointer';
      hint.textContent = held ? 'Tick the box above to continue.' : '';
    };
    ctx.on(box, 'change', show);
    ctx.on(btn, 'click', () => {
      if (!box.checked) {
        box.focus();
        return;
      }
      ctx.stage.dispatchEvent(new CustomEvent('fx:continued'));
      btn.textContent = 'Continued';
      ctx.after(1200, () => {
        btn.textContent = 'Continue';
        box.checked = false;
        show();
      });
    });
    show();
  },
};
