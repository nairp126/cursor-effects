import { INK, MUTED, PAPER, damp, lerp, place } from '../core.js';

const centered = {
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const BIG = '700 46px/1 var(--fx-font, system-ui, sans-serif)';
const mask = (x, y, r) =>
  `radial-gradient(circle ${r}px at ${x}px ${y}px, #000 25%, transparent 100%)`;

export const reveal = [
  {
    n: 18,
    name: 'Spotlight',
    hint: 'move',
    mount(ctx) {
      ctx.el('div', { ...centered, font: BIG, color: MUTED, opacity: '0.3' }, ctx.stage, 'reveal');
      const layer = ctx.layer();
      const lit = ctx.el('div', { ...centered, font: BIG, color: INK }, layer, 'reveal');
      ctx.loop(() => {
        const m = mask(ctx.p.x, ctx.p.y, 70);
        lit.style.webkitMaskImage = m;
        lit.style.maskImage = m;
      });
    },
  },
  {
    n: 19,
    name: 'Invert Circle',
    hint: 'move',
    mount(ctx) {
      // A white circle with `difference` blending flips whatever is under it.
      ctx.stage.style.isolation = 'isolate';
      ctx.el('div', { ...centered, font: BIG, color: INK }, ctx.stage, 'invert');
      const circle = ctx.dot(84, '#fff', ctx.stage, { mixBlendMode: 'difference' });
      let x = ctx.p.x;
      let y = ctx.p.y;
      let s = 0;
      ctx.loop((dt) => {
        x = lerp(x, ctx.p.x, damp(0.25, dt));
        y = lerp(y, ctx.p.y, damp(0.25, dt));
        s = lerp(s, ctx.p.inside ? 1 : 0, damp(0.2, dt));
        place(circle, x, y, `scale(${s})`);
      });
    },
  },
  {
    n: 20,
    name: 'Magnifier',
    hint: 'move over the text',
    mount(ctx) {
      const ZOOM = 2;
      const R = 44;
      const copy = 'Small print hides in plain sight. Pass the lens over it to read every word. '.repeat(5);
      const body = (parent) =>
        ctx.el(
          'div',
          {
            width: `${ctx.w}px`,
            height: `${ctx.h}px`,
            padding: '14px',
            boxSizing: 'border-box',
            font: '10px/1.35 var(--fx-font, system-ui, sans-serif)',
            color: INK,
            overflow: 'hidden',
          },
          parent,
          copy,
        );
      body(ctx.stage);
      const layer = ctx.layer();
      const lens = ctx.el(
        'div',
        {
          width: `${R * 2}px`,
          height: `${R * 2}px`,
          borderRadius: '50%',
          overflow: 'hidden',
          background: PAPER,
          boxShadow: `0 0 0 1.5px ${INK}`,
        },
        layer,
      );
      const inner = body(lens);
      inner.style.transformOrigin = '0 0';
      ctx.loop(() => {
        const { x, y } = ctx.p;
        place(lens, x, y);
        // Shift the enlarged copy so the point under the pointer sits in the lens centre.
        inner.style.transform = `translate(${R - x * ZOOM}px, ${R - y * ZOOM}px) scale(${ZOOM})`;
      });
    },
  },
];
