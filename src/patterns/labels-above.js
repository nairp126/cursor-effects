import { INK, MUTED, uniqueId } from '../core.js';
import { FONT, live, row } from '../transitions/ui.js';

const inputCss = {
  width: '100%',
  height: '36px',
  boxSizing: 'border-box',
  border: `1.5px solid ${INK}`,
  borderRadius: '8px',
  padding: '0 10px',
  background: '#fff',
  color: INK,
  font: `500 13px/1 ${FONT}`,
};

/**
 * "Put labels above inputs; placeholder text disappears when they start to type." Two fields side by side: the left
 * one is named only by its placeholder, so as soon as you type nothing says what it is for; the right one keeps a real
 * label above it. Both are labelled for a screen reader, so this is about sighted people and about reviewing a form.
 */
export const labelsAbove = {
  n: 2,
  name: 'Labels Above Inputs',
  hint: 'type in each',
  mount(ctx) {
    const r = row(ctx, { gap: '14px' });
    const column = (caption) => {
      const c = ctx.el('div', { position: 'static', width: '42%', display: 'flex', flexDirection: 'column', gap: '6px' }, r);
      return { c, caption: () => ctx.el('div', { position: 'static', font: `500 11px/1.3 ${FONT}`, color: MUTED }, c, caption) };
    };

    const left = column('Placeholder only: the name is gone once you type.');
    const a = live(ctx, 'input', { ...inputCss, position: 'static' }, left.c);
    a.placeholder = 'Email address';
    a.setAttribute('aria-label', 'Email address');
    left.caption();

    const right = column('Label above: it is always there.');
    const id = uniqueId('email');
    const label = live(ctx, 'label', { position: 'static', font: `600 12px/1 ${FONT}`, color: INK }, right.c, 'Email address');
    label.htmlFor = id;
    const b = live(ctx, 'input', { ...inputCss, position: 'static' }, right.c);
    b.id = id;
    right.caption();
  },
};
