import { clamp, INK } from '../core.js';
import { FONT, animate, buttonCss, easeOut, live, row } from './ui.js';

const MENU_W = 116;
const ITEMS = ['Rename', 'Share', 'Delete'];

/**
 * The menu grows out of the button you clicked, not from nowhere: `transform-origin` is set to that button's
 * centre. Escape or a click elsewhere closes it, and focus returns to the button.
 */
export const originMenu = {
  n: 7,
  name: 'Origin-Aware Menu',
  hint: 'click a button',
  mount(ctx) {
    const r = row(ctx, { justifyContent: 'space-between', padding: '0 16px', alignItems: 'flex-start', paddingTop: '28px' });
    const menu = ctx.el(
      'div',
      {
        width: `${MENU_W}px`,
        padding: '4px',
        borderRadius: '10px',
        background: '#fff',
        border: '1px solid color-mix(in srgb, var(--fx-ink, #17212B) 14%, transparent)',
        boxShadow: '0 8px 22px rgba(0,0,0,0.16)',
        display: 'none',
        pointerEvents: 'auto',
      },
    );
    menu.setAttribute('role', 'menu');
    for (const name of ITEMS) {
      const item = live(
        ctx,
        'button',
        { display: 'block', width: '100%', textAlign: 'left', border: '0', background: 'transparent', color: INK, font: `500 12px/1 ${FONT}`, padding: '9px 10px', borderRadius: '6px', cursor: 'pointer' },
        menu,
        name,
      );
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      ctx.on(item, 'click', () => close(true));
    }

    let openFor = null;
    const open = (trigger) => {
      const b = ctx.rel(trigger);
      const left = clamp(b.cx - MENU_W / 2, 6, ctx.w - MENU_W - 6);
      menu.style.display = 'block';
      menu.style.left = `${left}px`;
      menu.style.top = `${b.y + b.h + 6}px`;
      // The point on the menu that sits right under the button's centre.
      menu.style.transformOrigin = `${(b.cx - left).toFixed(1)}px 0px`;
      animate(menu, [{ transform: 'scale(0.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 200, easing: easeOut });
      openFor = trigger;
      trigger.setAttribute('aria-expanded', 'true');
      menu.firstElementChild?.focus();
    };
    const close = (refocus) => {
      if (!openFor) return;
      const t = openFor;
      menu.style.display = 'none';
      t.setAttribute('aria-expanded', 'false');
      openFor = null;
      if (refocus) t.focus();
    };

    for (const label of ['Menu', 'More']) {
      const t = live(ctx, 'button', buttonCss({ height: '34px', padding: '0 14px', borderRadius: '8px' }), r, label);
      t.type = 'button';
      t.setAttribute('aria-haspopup', 'menu');
      t.setAttribute('aria-expanded', 'false');
      ctx.on(t, 'click', (e) => {
        e.stopPropagation();
        const same = openFor === t;
        close(false);
        if (!same) open(t);
      });
    }
    ctx.on(ctx.stage, 'click', () => close(false));
    ctx.on(ctx.stage, 'keydown', (e) => e.key === 'Escape' && close(true));
  },
};
