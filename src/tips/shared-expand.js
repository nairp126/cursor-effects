import { ACCENT, INK, MUTED } from '../core.js';
import { FONT, easeOut, live, ms } from '../transitions/ui.js';

const TILE = 72;
const PAD = 12;
const BANNER = 64; // height of the colour block once the card is open

/**
 * "Don't swap it out, grow it, so your eye never loses it." One element is the closed tile and the open card:
 * it changes size and position, and the detail fades in after it arrives. The coloured block is the button,
 * so it stays under your finger to close it again. Escape closes too.
 */
export const sharedExpand = {
  n: 2,
  name: 'Expand the Same Element',
  hint: 'click the tile',
  mount(ctx) {
    const card = live(
      ctx,
      'div',
      {
        position: 'absolute',
        overflow: 'hidden',
        background: '#fff',
        border: `1.5px solid ${INK}`,
        transition: ['left', 'top', 'width', 'height', 'border-radius'].map((p) => `${p} ${ms(420)}ms ${easeOut}`).join(', '),
      },
      ctx.stage,
    );
    const swatch = live(
      ctx,
      'button',
      { position: 'absolute', left: '0', top: '0', width: '100%', border: '0', padding: '0', cursor: 'pointer', background: ACCENT, transition: `height ${ms(420)}ms ${easeOut}` },
      card,
    );
    swatch.type = 'button';
    const detail = ctx.el(
      'div',
      { position: 'absolute', left: '14px', right: '14px', top: `${BANNER + 12}px`, font: `500 12px/1.45 ${FONT}`, color: INK, opacity: '0', transition: `opacity ${ms(200)}ms` },
      card,
    );
    ctx.el('div', { position: 'static', font: `700 14px/1.2 ${FONT}`, marginBottom: '6px' }, detail, 'Wipe report');
    ctx.el('div', { position: 'static', color: MUTED }, detail, 'Same card, now with room for the detail.');

    let open = false;
    const layout = () => {
      const w = ctx.w;
      const h = ctx.h;
      Object.assign(card.style, open
        ? { left: `${PAD}px`, top: `${PAD}px`, width: `${w - PAD * 2}px`, height: `${h - PAD * 2}px`, borderRadius: '14px' }
        : { left: `${(w - TILE) / 2}px`, top: `${(h - TILE) / 2}px`, width: `${TILE}px`, height: `${TILE}px`, borderRadius: '16px' });
      swatch.style.height = open ? `${BANNER}px` : '100%';
      swatch.setAttribute('aria-expanded', String(open));
      swatch.setAttribute('aria-label', open ? 'Close the card' : 'Open the card');
      detail.style.transitionDelay = open ? `${ms(220)}ms` : '0ms';
      detail.style.opacity = open ? '1' : '0';
    };
    const toggle = (next = !open) => {
      open = next;
      layout();
    };
    layout();
    ctx.on(swatch, 'click', () => toggle());
    ctx.on(ctx.stage, 'keydown', (e) => e.key === 'Escape' && open && toggle(false));
  },
};
