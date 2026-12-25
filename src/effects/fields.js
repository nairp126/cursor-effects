import { ACCENT, INK, MUTED, clamp, damp, lerp } from '../core.js';

/** Evenly spaced cells filling the stage; `make` builds each element. */
function grid(ctx, gap, make) {
  const cols = Math.max(2, Math.floor(ctx.w / gap));
  const rows = Math.max(2, Math.floor(ctx.h / gap));
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ((c + 0.5) * ctx.w) / cols;
      const y = ((r + 0.5) * ctx.h) / rows;
      cells.push({ x, y, ox: 0, oy: 0, s: 1, e: make(x, y) });
    }
  }
  return cells;
}
const falloff = (d, R) => Math.pow(clamp(1 - d / R, 0, 1), 2);

export const fields = [
  {
    n: 32,
    name: 'Repel Dots',
    hint: 'move',
    mount(ctx) {
      const R = 90;
      const dots = grid(ctx, 20, () => ctx.dot(4, INK));
      ctx.loop((dt) => {
        for (const d of dots) {
          const dx = d.x - ctx.p.x;
          const dy = d.y - ctx.p.y;
          const dist = Math.hypot(dx, dy) || 1;
          const push = ctx.p.inside ? falloff(dist, R) * 38 : 0;
          d.ox = lerp(d.ox, (dx / dist) * push, damp(0.2, dt));
          d.oy = lerp(d.oy, (dy / dist) * push, damp(0.2, dt));
          d.e.style.transform = `translate(${d.x + d.ox}px, ${d.y + d.oy}px) translate(-50%, -50%)`;
        }
      });
    },
  },
  {
    n: 33,
    name: 'Grid Bulge',
    hint: 'move',
    mount(ctx) {
      const R = 80;
      const dots = grid(ctx, 20, () => ctx.dot(4, MUTED));
      ctx.loop((dt) => {
        for (const d of dots) {
          const f = ctx.p.inside ? falloff(Math.hypot(d.x - ctx.p.x, d.y - ctx.p.y), R) : 0;
          d.s = lerp(d.s, 1 + f * 3.2, damp(0.25, dt));
          d.e.style.background = f > 0.15 ? ACCENT : MUTED;
          d.e.style.transform = `translate(${d.x}px, ${d.y}px) translate(-50%, -50%) scale(${d.s})`;
        }
      });
    },
  },
  {
    n: 34,
    name: 'Compass Field',
    hint: 'move',
    mount(ctx) {
      const needles = grid(ctx, 24, () => ctx.el('div', { width: '14px', height: '2px', borderRadius: '1px', background: INK, opacity: '0.7' }));
      ctx.loop(() => {
        for (const n of needles) {
          const a = ctx.p.inside ? Math.atan2(ctx.p.y - n.y, ctx.p.x - n.x) : 0;
          n.e.style.transform = `translate(${n.x}px, ${n.y}px) translate(-50%, -50%) rotate(${a}rad)`;
        }
      });
    },
  },
];
