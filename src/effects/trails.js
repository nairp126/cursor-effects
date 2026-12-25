import { ACCENT, ARROW_SVG, INK, clamp, damp, place, lerp } from '../core.js';

/** Keeps the last `n` pointer positions, newest first. */
function history(ctx, n) {
  const h = [];
  ctx.loop(() => {
    h.unshift({ x: ctx.p.x, y: ctx.p.y });
    if (h.length > n) h.pop();
  });
  return h;
}
const at = (h, i) => h[Math.min(i, h.length - 1)];

export const trails = [
  {
    n: 1,
    name: 'Dot Trail',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const N = 14;
      const h = history(ctx, N * 3);
      const dots = Array.from({ length: N }, (_, i) => ctx.dot(11 - i * 0.6, ACCENT, layer));
      ctx.loop(() => {
        if (!h.length) return;
        dots.forEach((d, i) => {
          const q = at(h, i * 3);
          place(d, q.x, q.y);
          d.style.opacity = String(1 - i / N);
        });
      });
    },
  },
  {
    n: 2,
    name: 'Line Trail',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const N = 26;
      const h = history(ctx, N + 1);
      const svg = ctx.svgLayer(layer);
      const segs = Array.from({ length: N }, (_, i) => {
        const l = ctx.svg('line', { 'stroke-linecap': 'round' }, svg);
        l.style.stroke = INK;
        l.style.strokeWidth = String(2.4 * (1 - i / N) + 0.4);
        l.style.opacity = String(1 - i / N);
        return l;
      });
      ctx.loop(() => {
        if (h.length < 2) return;
        segs.forEach((l, i) => {
          const a = at(h, i);
          const b = at(h, i + 1);
          l.setAttribute('x1', a.x);
          l.setAttribute('y1', a.y);
          l.setAttribute('x2', b.x);
          l.setAttribute('y2', b.y);
        });
      });
    },
  },
  {
    n: 3,
    name: 'Ghost Copies',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const N = 5;
      const h = history(ctx, N * 5);
      const ghosts = Array.from({ length: N }, (_, i) => {
        const g = ctx.html({}, ARROW_SVG, layer);
        g.style.opacity = String(0.55 * (1 - i / N));
        return g;
      });
      ctx.loop(() => {
        if (!h.length) return;
        ghosts.forEach((g, i) => {
          const q = at(h, (i + 1) * 5);
          g.style.transform = `translate(${q.x - 3}px, ${q.y - 2}px)`;
        });
      });
    },
  },
  {
    n: 8,
    name: 'Comet Tail',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const N = 30;
      const h = history(ctx, N);
      const dots = Array.from({ length: N }, (_, i) => {
        const d = ctx.dot(16 * (1 - i / N) + 2, ACCENT, layer);
        d.style.opacity = String(Math.pow(1 - i / N, 1.5));
        d.style.boxShadow = `0 0 8px ${ACCENT}`;
        return d;
      });
      ctx.loop(() => {
        if (!h.length) return;
        dots.forEach((d, i) => {
          const q = at(h, i);
          place(d, q.x, q.y);
        });
      });
    },
  },
  {
    n: 9,
    name: 'Follow Chain',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const N = 10;
      const pos = Array.from({ length: N }, () => ({ x: ctx.p.x, y: ctx.p.y }));
      const dots = pos.map((_, i) => ctx.dot(12 - i, i === 0 ? ACCENT : INK, layer));
      ctx.loop((dt) => {
        let tx = ctx.p.x;
        let ty = ctx.p.y;
        pos.forEach((q, i) => {
          q.x = lerp(q.x, tx, damp(0.35, dt));
          q.y = lerp(q.y, ty, damp(0.35, dt));
          tx = q.x;
          ty = q.y;
          place(dots[i], q.x, q.y);
        });
      });
    },
  },
  {
    n: 10,
    name: 'Word Trail',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const word = 'cursor';
      const h = history(ctx, (word.length + 1) * 5);
      const letters = [...word].map((ch, i) =>
        ctx.el(
          'div',
          { font: '600 15px/1 var(--fx-mono, ui-monospace, monospace)', color: INK, opacity: String(1 - i * 0.12) },
          layer,
          ch,
        ),
      );
      ctx.loop(() => {
        if (!h.length) return;
        letters.forEach((l, i) => {
          const q = at(h, (i + 1) * 5);
          place(l, q.x, q.y);
        });
      });
    },
  },
  {
    n: 13,
    name: 'Ink Brush',
    hint: 'move',
    mount(ctx) {
      const svg = ctx.svgLayer();
      let lx = ctx.p.x;
      let ly = ctx.p.y;
      ctx.loop(() => {
        const { p } = ctx;
        const speed = Math.hypot(p.vx, p.vy);
        if (!p.inside || speed < 30) {
          lx = p.x;
          ly = p.y;
          return;
        }
        // Faster strokes are thinner, like a dry brush.
        const r = clamp(10 - speed / 160, 2.5, 10);
        const d = Math.hypot(p.x - lx, p.y - ly);
        const steps = clamp(Math.ceil(d / (r * 0.7)), 1, 12);
        for (let s = 1; s <= steps; s++) {
          const c = ctx.svg('circle', { cx: lerp(lx, p.x, s / steps), cy: lerp(ly, p.y, s / steps), r }, svg);
          c.style.fill = INK;
          ctx.fade(c, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 1100 });
        }
        lx = p.x;
        ly = p.y;
      });
    },
  },
  {
    n: 14,
    name: 'Pixel Trail',
    hint: 'move',
    mount(ctx) {
      const SIZE = 10;
      let last = '';
      ctx.loop(() => {
        const { p } = ctx;
        if (!p.inside) return;
        const cx = Math.floor(p.x / SIZE);
        const cy = Math.floor(p.y / SIZE);
        const key = `${cx},${cy}`;
        if (key === last) return;
        last = key;
        const sq = ctx.el('div', { width: `${SIZE}px`, height: `${SIZE}px`, background: ACCENT });
        sq.style.transform = `translate(${cx * SIZE}px, ${cy * SIZE}px)`;
        ctx.fade(sq, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 });
      });
    },
  },
];
