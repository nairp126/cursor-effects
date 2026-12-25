import { ACCENT, INK } from '../core.js';

const rand = (a, b) => a + Math.random() * (b - a);

/** Calls `spawn(x, y)` each time the pointer has travelled `every` px while inside the stage. */
function onTravel(ctx, every, spawn) {
  let lx = ctx.p.x;
  let ly = ctx.p.y;
  ctx.loop(() => {
    const { p } = ctx;
    if (!p.inside) {
      lx = p.x;
      ly = p.y;
      return;
    }
    if (Math.hypot(p.x - lx, p.y - ly) >= every) {
      lx = p.x;
      ly = p.y;
      spawn(p.x, p.y);
    }
  });
}

export const particles = [
  {
    n: 11,
    name: 'Sparkles',
    hint: 'move',
    mount(ctx) {
      onTravel(ctx, 14, (x, y) => {
        const s = ctx.el(
          'div',
          { font: `${rand(9, 16)}px/1 system-ui, sans-serif`, color: Math.random() > 0.5 ? ACCENT : INK },
          ctx.stage,
          '✦',
        );
        const from = `translate(${x + rand(-8, 8)}px, ${y + rand(-8, 8)}px) translate(-50%, -50%)`;
        s.style.transform = from;
        ctx.fade(
          s,
          [
            { transform: `${from} scale(1) rotate(0deg)`, opacity: 1 },
            { transform: `${from} translateY(${rand(16, 30)}px) scale(0) rotate(${rand(-90, 90)}deg)`, opacity: 0 },
          ],
          { duration: 750 },
        );
      });
    },
  },
  {
    n: 12,
    name: 'Confetti',
    hint: 'move',
    mount(ctx) {
      const colors = [ACCENT, INK, '#E3A72F', '#3C7DA6'];
      onTravel(ctx, 12, (x, y) => {
        const c = ctx.el('div', {
          width: `${rand(4, 6)}px`,
          height: `${rand(6, 9)}px`,
          background: colors[Math.floor(Math.random() * colors.length)],
        });
        const from = `translate(${x}px, ${y}px)`;
        c.style.transform = from;
        ctx.fade(
          c,
          [
            { transform: `${from} rotate(0deg)`, opacity: 1 },
            { transform: `translate(${x + rand(-36, 36)}px, ${y + rand(30, 70)}px) rotate(${rand(300, 720)}deg)`, opacity: 0 },
          ],
          { duration: 950, easing: 'cubic-bezier(.3,.6,.5,1)' },
        );
      });
    },
  },
];
