import { ACCENT, INK, MUTED, PAPER, WASH, damp, lerp, place, uniqueId } from '../core.js';

const centered = {
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const LABEL = '600 14px/1 var(--fx-font, system-ui, sans-serif)';

export const interactive = [
  {
    n: 21,
    name: 'Hover Grow',
    hint: 'hover the link',
    mount(ctx) {
      const row = ctx.el('div', centered);
      const link = ctx.el(
        'span',
        { position: 'static', font: LABEL, color: INK, textDecoration: 'underline', textUnderlineOffset: '4px' },
        row,
        'Read more',
      );
      const layer = ctx.layer();
      const ring = ctx.dot(20, 'transparent', layer, { border: `1.5px solid ${INK}`, boxSizing: 'border-box' });
      let x = ctx.p.x;
      let y = ctx.p.y;
      let size = 20;
      ctx.loop((dt) => {
        x = lerp(x, ctx.p.x, damp(0.3, dt));
        y = lerp(y, ctx.p.y, damp(0.3, dt));
        const hot = ctx.over(link, 14);
        size = lerp(size, hot ? 72 : 20, damp(0.2, dt));
        ring.style.width = ring.style.height = `${size}px`;
        ring.style.background = hot ? WASH : 'transparent';
        place(ring, x, y);
      });
    },
  },
  {
    n: 22,
    name: 'Magnetic',
    hint: 'move near the button',
    mount(ctx) {
      const row = ctx.el('div', centered);
      const btn = ctx.el(
        'div',
        {
          position: 'static',
          padding: '12px 22px',
          borderRadius: '999px',
          background: INK,
          color: PAPER,
          font: LABEL,
        },
        row,
        'Hover',
      );
      let ox = 0;
      let oy = 0;
      ctx.loop((dt) => {
        const b = ctx.rel(btn);
        // `b` includes the current offset, so measure from the resting centre.
        const cx = b.cx - ox;
        const cy = b.cy - oy;
        const dx = ctx.p.x - cx;
        const dy = ctx.p.y - cy;
        const near = ctx.p.inside && Math.hypot(dx, dy) < 110;
        ox = lerp(ox, near ? dx * 0.35 : 0, damp(0.2, dt));
        oy = lerp(oy, near ? dy * 0.35 : 0, damp(0.2, dt));
        btn.style.transform = `translate(${ox}px, ${oy}px)`;
      });
    },
  },
  {
    n: 23,
    name: 'Snap to Button',
    hint: 'hover a button',
    mount(ctx) {
      const row = ctx.el('div', { ...centered, gap: '10px' });
      const btns = ['Snap', 'To', 'Me'].map((t) =>
        ctx.el(
          'div',
          { position: 'static', padding: '10px 16px', font: LABEL, color: INK, borderRadius: '8px' },
          row,
          t,
        ),
      );
      const layer = ctx.layer();
      const box = ctx.el(
        'div',
        {
          border: `1.5px solid ${ACCENT}`,
          boxSizing: 'border-box',
          transition: 'left 140ms ease-out, top 140ms ease-out, width 140ms ease-out, height 140ms ease-out, border-radius 140ms',
        },
        layer,
      );
      ctx.loop(() => {
        const hit = btns.find((b) => ctx.over(b, 6));
        if (hit) {
          const r = ctx.rel(hit);
          Object.assign(box.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, borderRadius: '8px' });
        } else {
          Object.assign(box.style, { left: `${ctx.p.x - 9}px`, top: `${ctx.p.y - 9}px`, width: '18px', height: '18px', borderRadius: '50%' });
        }
      });
    },
  },
  {
    n: 24,
    name: 'View Label',
    hint: 'hover the picture',
    mount(ctx) {
      const row = ctx.el('div', centered);
      const card = ctx.el(
        'div',
        {
          position: 'static',
          width: '150px',
          height: '92px',
          borderRadius: '8px',
          background: `linear-gradient(135deg, ${MUTED}, color-mix(in srgb, ${MUTED} 40%, ${PAPER}))`,
        },
        row,
      );
      const label = ctx.el(
        'div',
        { padding: '8px 14px', borderRadius: '999px', background: ACCENT, color: '#fff', font: LABEL },
        ctx.stage,
        'View',
      );
      let x = ctx.p.x;
      let y = ctx.p.y;
      let s = 0;
      ctx.loop((dt) => {
        x = lerp(x, ctx.p.x, damp(0.3, dt));
        y = lerp(y, ctx.p.y, damp(0.3, dt));
        s = lerp(s, ctx.over(card) ? 1 : 0, damp(0.25, dt));
        place(label, x, y, `scale(${s})`);
      });
    },
  },
  {
    n: 25,
    name: 'Tooltip',
    hint: 'hover the bell',
    mount(ctx) {
      const row = ctx.el('div', centered);
      const bell = ctx.el(
        'div',
        {
          position: 'static',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: `1.5px solid ${INK}`,
          boxSizing: 'border-box',
          display: 'grid',
          placeItems: 'center',
          font: LABEL,
          color: INK,
        },
        row,
        '!',
      );
      const tip = ctx.el(
        'div',
        { padding: '6px 10px', borderRadius: '6px', background: INK, color: PAPER, font: '500 12px/1 var(--fx-font, system-ui, sans-serif)' },
        ctx.stage,
        'Alerts',
      );
      let x = ctx.p.x;
      let y = ctx.p.y;
      let o = 0;
      ctx.loop((dt) => {
        x = lerp(x, ctx.p.x + 30, damp(0.3, dt));
        y = lerp(y, ctx.p.y - 22, damp(0.3, dt));
        o = lerp(o, ctx.over(bell, 4) ? 1 : 0, damp(0.3, dt));
        tip.style.opacity = String(o);
        tip.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.85 + 0.15 * o})`;
      });
    },
  },
  {
    n: 26,
    name: 'Text Ring',
    hint: 'move',
    mount(ctx) {
      const layer = ctx.layer();
      const id = uniqueId('ring');
      const box = ctx.html(
        { width: '84px', height: '84px' },
        `<svg viewBox="0 0 84 84" width="84" height="84" style="display:block;overflow:visible"><defs><path id="${id}" d="M42,42 m-31,0 a31,31 0 1,1 62,0 a31,31 0 1,1 -62,0"/></defs><g class="spin"><text font-size="10" font-weight="600" letter-spacing="2" fill="${INK}" style="font-family:var(--fx-font,system-ui,sans-serif)"><textPath href="#${id}">HELLO · HELLO · HELLO · HELLO · </textPath></text></g></svg>`,
        layer,
      );
      const spin = box.querySelector('.spin');
      let x = ctx.p.x;
      let y = ctx.p.y;
      let a = 0;
      ctx.loop((dt) => {
        x = lerp(x, ctx.p.x, damp(0.3, dt));
        y = lerp(y, ctx.p.y, damp(0.3, dt));
        a += dt * 60;
        place(box, x, y);
        spin.setAttribute('transform', `rotate(${a} 42 42)`);
      });
    },
  },
  {
    n: 35,
    name: 'Tilt Card',
    hint: 'move over the card',
    mount(ctx) {
      const card = ctx.el(
        'div',
        {
          left: '50%',
          top: '50%',
          width: '150px',
          height: '94px',
          borderRadius: '10px',
          background: INK,
          color: PAPER,
          font: LABEL,
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 8px 20px rgba(0,0,0,.25)',
        },
        ctx.stage,
        'CARD',
      );
      let rx = 0;
      let ry = 0;
      ctx.loop((dt) => {
        const b = ctx.rel(card);
        const hot = ctx.over(card);
        const tx = hot ? ((ctx.p.y - b.cy) / b.h) * -22 : 0;
        const ty = hot ? ((ctx.p.x - b.cx) / b.w) * 22 : 0;
        rx = lerp(rx, tx, damp(0.2, dt));
        ry = lerp(ry, ty, damp(0.2, dt));
        card.style.transform = `translate(-50%, -50%) perspective(500px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    },
  },
];
