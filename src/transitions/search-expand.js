import { INK } from '../core.js';
import { FONT, live, ms, row } from './ui.js';

const SIZE = 40;
const OPEN_W = 196;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const GLASS =
  '<svg viewBox="0 0 24 24" width="18" height="18" style="display:block" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

/**
 * The magnifier icon unrolls into a text field. While the field widens the icon slides from the middle to the
 * left edge. Escape (or leaving the field empty) rolls it back up.
 */
export const searchExpand = {
  n: 8,
  name: 'Search Expand',
  hint: 'click the icon',
  mount(ctx) {
    const r = row(ctx);
    const box = ctx.el(
      'div',
      {
        position: 'relative',
        width: `${SIZE}px`,
        height: `${SIZE}px`,
        borderRadius: `${SIZE / 2}px`,
        border: `1.5px solid ${INK}`,
        background: '#fff',
        overflow: 'hidden',
        transition: `width ${ms(300)}ms ${EASE}`,
        pointerEvents: 'auto',
      },
      r,
    );
    const icon = live(
      ctx,
      'button',
      {
        position: 'absolute',
        top: '0',
        left: '50%',
        width: `${SIZE - 3}px`,
        height: `${SIZE - 3}px`,
        marginLeft: `${-(SIZE - 3) / 2}px`,
        border: '0',
        background: 'transparent',
        color: INK,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0',
        transition: `left ${ms(300)}ms ${EASE}, margin-left ${ms(300)}ms ${EASE}`,
      },
      box,
    );
    icon.type = 'button';
    icon.innerHTML = GLASS;
    icon.setAttribute('aria-label', 'Search');
    icon.setAttribute('aria-expanded', 'false');

    const input = live(
      ctx,
      'input',
      {
        position: 'absolute',
        left: `${SIZE - 3}px`,
        top: '0',
        width: `${OPEN_W - SIZE - 10}px`,
        height: `${SIZE - 3}px`,
        border: '0',
        outline: 'none',
        background: 'transparent',
        color: INK,
        font: `500 13px/1 ${FONT}`,
        opacity: '0',
        transition: `opacity ${ms(200)}ms`,
        padding: '0',
      },
      box,
    );
    input.type = 'search';
    input.placeholder = 'Search serials';
    input.setAttribute('aria-label', 'Search');
    input.tabIndex = -1;

    let isOpen = false;
    const set = (next) => {
      isOpen = next;
      icon.setAttribute('aria-expanded', String(next));
      box.style.width = `${next ? OPEN_W : SIZE}px`;
      icon.style.left = next ? '0' : '50%';
      icon.style.marginLeft = next ? '0' : `${-(SIZE - 3) / 2}px`;
      input.style.opacity = next ? '1' : '0';
      input.tabIndex = next ? 0 : -1;
      if (next) input.focus();
      else {
        input.value = '';
        icon.focus();
      }
    };
    ctx.on(icon, 'click', () => set(!isOpen));
    ctx.on(input, 'keydown', (e) => e.key === 'Escape' && set(false));
    // Leaving an empty field rolls it up, unless the focus went to the icon (that click closes it itself).
    ctx.on(input, 'blur', (e) => isOpen && !input.value && e.relatedTarget !== icon && set(false));
  },
};
