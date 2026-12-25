import { ACCENT, INK, MUTED, damp, lerp, lerpAngle, place, uniqueId } from '../core.js';

/** A position that eases toward the pointer. */
function follower(ctx, k) {
  const f = { x: ctx.p.x, y: ctx.p.y };
  f.update = (dt) => {
    f.x = lerp(f.x, ctx.p.x, damp(k, dt));
    f.y = lerp(f.y, ctx.p.y, damp(k, dt));
  };
  return f;
}

export const followers = [
  {
    n: 4,
    name: 'Lag Ring',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const ring = ctx.el(
        'div',
        { width: '34px', height: '34px', borderRadius: '50%', border: `1.5px solid ${INK}`, boxSizing: 'border-box' },
        layer,
      );
      const f = follower(ctx, 0.12);
      ctx.loop((dt) => {
        f.update(dt);
        place(ring, f.x, f.y);
      });
    },
  },
  {
    n: 5,
    name: 'Dot & Ring',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const dot = ctx.dot(6, ACCENT, layer);
      const ring = ctx.el(
        'div',
        { width: '30px', height: '30px', borderRadius: '50%', border: `1.5px solid ${ACCENT}`, boxSizing: 'border-box' },
        layer,
      );
      const f = follower(ctx, 0.18);
      ctx.loop((dt) => {
        f.update(dt);
        place(dot, ctx.p.x, ctx.p.y);
        place(ring, f.x, f.y);
      });
    },
  },
  {
    n: 6,
    name: 'Elastic Blob',
    hint: 'move fast',
    mount(ctx) {
      const layer = ctx.layer();
      const blob = ctx.dot(24, ACCENT, layer);
      const f = follower(ctx, 0.25);
      ctx.loop((dt) => {
        f.update(dt);
        const speed = Math.hypot(ctx.p.vx, ctx.p.vy);
        const stretch = 1 + Math.min(speed / 1500, 0.9);
        const angle = Math.atan2(ctx.p.vy, ctx.p.vx);
        place(blob, f.x, f.y, `rotate(${angle}rad) scale(${stretch}, ${1 / stretch})`);
      });
    },
  },
  {
    n: 7,
    name: 'Gooey Follow',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const id = uniqueId('goo');
      // The blur + contrast filter is what makes touching circles merge.
      ctx.html(
        { width: '0', height: '0' },
        `<svg width="0" height="0"><filter id="${id}"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/></filter></svg>`,
        layer,
      );
      const goo = ctx.el('div', { width: '100%', height: '100%', filter: `url(#${id})` }, layer);
      const N = 5;
      const pos = Array.from({ length: N }, () => ({ x: ctx.p.x, y: ctx.p.y }));
      const blobs = pos.map((_, i) => ctx.dot(26 - i * 4, ACCENT, goo));
      ctx.loop((dt) => {
        let tx = ctx.p.x;
        let ty = ctx.p.y;
        pos.forEach((q, i) => {
          q.x = lerp(q.x, tx, damp(0.3 - i * 0.04, dt));
          q.y = lerp(q.y, ty, damp(0.3 - i * 0.04, dt));
          tx = q.x;
          ty = q.y;
          place(blobs[i], q.x, q.y);
        });
      });
    },
  },
  {
    n: 15,
    name: 'Orbit Dots',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const dots = [0, 1, 2].map(() => ctx.dot(7, ACCENT, layer));
      const f = follower(ctx, 0.3);
      let t = 0;
      ctx.loop((dt) => {
        f.update(dt);
        t += dt * 3;
        dots.forEach((d, i) => {
          const a = t + (i * Math.PI * 2) / 3;
          place(d, f.x + Math.cos(a) * 20, f.y + Math.sin(a) * 20);
        });
      });
    },
  },
  {
    n: 16,
    name: 'Heading Arrow',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const arrow = ctx.html(
        {},
        `<svg viewBox="0 0 24 24" width="26" height="26" style="display:block"><path d="M12 2l8 19-8-5-8 5z" fill="${ACCENT}"/></svg>`,
        layer,
      );
      const f = follower(ctx, 0.3);
      let heading = 0;
      ctx.loop((dt) => {
        f.update(dt);
        const speed = Math.hypot(ctx.p.vx, ctx.p.vy);
        // Only turn while moving, so it keeps its last heading at rest.
        if (speed > 60) heading = lerpAngle(heading, Math.atan2(ctx.p.vy, ctx.p.vx) + Math.PI / 2, damp(0.25, dt));
        place(arrow, f.x, f.y, `rotate(${heading}rad)`);
      });
    },
  },
  {
    n: 17,
    name: 'Crosshair',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const line = { background: INK, opacity: '0.55' };
      const v = ctx.el('div', { width: '1px', height: '100%', ...line }, layer);
      const hz = ctx.el('div', { width: '100%', height: '1px', ...line }, layer);
      const ring = ctx.el(
        'div',
        { width: '12px', height: '12px', borderRadius: '50%', border: `1.5px solid ${INK}`, boxSizing: 'border-box' },
        layer,
      );
      const label = ctx.el(
        'div',
        { font: '500 10px/1 var(--fx-mono, ui-monospace, monospace)', color: MUTED, whiteSpace: 'nowrap' },
        layer,
      );
      ctx.loop(() => {
        const x = Math.round(ctx.p.x);
        const y = Math.round(ctx.p.y);
        v.style.transform = `translateX(${x}px)`;
        hz.style.transform = `translateY(${y}px)`;
        place(ring, x, y);
        label.textContent = `${x}, ${y}`;
        label.style.transform = `translate(${x - 56}px, ${y - 18}px)`;
      });
    },
  },
];
