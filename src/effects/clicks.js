import { ACCENT, INK, MUTED, WASH, place } from '../core.js';

const LABEL = '600 14px/1 var(--fx-font, system-ui, sans-serif)';

export const clicks = [
  {
    n: 27,
    name: 'Click Ripple',
    hint: 'click',
    mount(ctx) {
      ctx.on(ctx.stage, 'pointerdown', () => ctx.ring(ctx.p.x, ctx.p.y, { size: 120, duration: 700 }));
    },
  },
  {
    n: 28,
    name: 'Click Burst',
    hint: 'click',
    mount(ctx) {
      ctx.on(ctx.stage, 'pointerdown', () => {
        const { x, y } = ctx.p;
        const N = 10;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          const ray = ctx.el('div', { width: '10px', height: '2px', background: ACCENT, borderRadius: '1px' });
          const at = (d) => `translate(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d}px) rotate(${a}rad)`;
          ray.style.transform = at(8);
          ctx.fade(ray, [{ transform: at(8), opacity: 1 }, { transform: at(38), opacity: 0 }], { duration: 520 });
        }
      });
    },
  },
  {
    n: 29,
    name: 'Hold to Fill',
    hint: 'press and hold',
    mount(ctx) {
      const R = 22;
      const C = 2 * Math.PI * R;
      const layer = ctx.layer();
      const box = ctx.html(
        { width: '56px', height: '56px' },
        `<svg viewBox="0 0 56 56" width="56" height="56" style="display:block"><circle cx="28" cy="28" r="${R}" fill="none" stroke-width="3" class="track"/><circle cx="28" cy="28" r="${R}" fill="none" stroke-width="3" stroke-linecap="round" transform="rotate(-90 28 28)" stroke-dasharray="${C}" stroke-dashoffset="${C}" class="fill"/></svg>`,
        layer,
      );
      const track = box.querySelector('.track');
      const fill = box.querySelector('.fill');
      track.style.stroke = MUTED;
      track.style.opacity = '0.35';
      fill.style.stroke = ACCENT;
      let progress = 0;
      let done = false;
      ctx.loop((dt) => {
        place(box, ctx.p.x, ctx.p.y);
        if (ctx.p.down && !done) {
          progress += dt / 0.9;
          if (progress >= 1) {
            progress = 1;
            done = true;
            ctx.ring(ctx.p.x, ctx.p.y, { size: 90 });
            // Listen for this on the stage to run the held action.
            ctx.stage.dispatchEvent(new CustomEvent('fx:hold-complete'));
          }
        } else if (!ctx.p.down) {
          done = false;
          progress = Math.max(0, progress - dt * 3);
        }
        fill.style.strokeDashoffset = String(C * (1 - progress));
      });
    },
  },
  {
    n: 30,
    name: 'Drag Select',
    hint: 'drag a box',
    mount(ctx) {
      const COLS = 8;
      const ROWS = 4;
      const padX = 26;
      const padY = 24;
      const dots = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = padX + (c * (ctx.w - padX * 2)) / (COLS - 1);
          const y = padY + (r * (ctx.h - padY * 2)) / (ROWS - 1);
          dots.push({ x, y, e: ctx.dot(8, MUTED, ctx.stage, { transform: `translate(${x}px, ${y}px) translate(-50%, -50%)` }) });
        }
      }
      const box = ctx.el('div', {
        border: `1.5px solid ${ACCENT}`,
        background: WASH,
        boxSizing: 'border-box',
        display: 'none',
      });
      let ax = 0;
      let ay = 0;
      ctx.on(ctx.stage, 'pointerdown', () => {
        ax = ctx.p.x;
        ay = ctx.p.y;
      });
      ctx.loop(() => {
        const { p } = ctx;
        if (!p.down) {
          box.style.display = 'none';
          return;
        }
        const x0 = Math.min(ax, p.x);
        const y0 = Math.min(ay, p.y);
        const x1 = Math.max(ax, p.x);
        const y1 = Math.max(ay, p.y);
        Object.assign(box.style, { display: 'block', left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
        for (const d of dots) {
          const hit = d.x >= x0 && d.x <= x1 && d.y >= y0 && d.y <= y1;
          d.e.style.background = hit ? ACCENT : MUTED;
        }
      });
    },
  },
  {
    n: 31,
    name: 'Text Select',
    hint: 'drag across the words',
    mount(ctx) {
      ctx.stage.style.cursor = 'text';
      const para = ctx.el('div', {
        width: '100%',
        height: '100%',
        padding: '0 18px',
        boxSizing: 'border-box',
        display: 'flex',
        flexWrap: 'wrap',
        alignContent: 'center',
        justifyContent: 'center',
        gap: '4px 6px',
      });
      const words = 'Drag across these words to select them'.split(' ').map((w) =>
        ctx.el('span', { position: 'static', font: LABEL, color: INK, padding: '2px 3px', borderRadius: '3px' }, para, w),
      );
      let anchor = -1;
      let range = null;
      const indexUnder = () => words.findIndex((w) => ctx.over(w, 3));
      ctx.on(ctx.stage, 'pointerdown', () => {
        anchor = indexUnder();
        range = anchor < 0 ? null : [anchor, anchor];
      });
      ctx.loop(() => {
        const hover = indexUnder();
        if (ctx.p.down && anchor >= 0 && hover >= 0) range = [Math.min(anchor, hover), Math.max(anchor, hover)];
        words.forEach((w, i) => {
          const picked = range && i >= range[0] && i <= range[1];
          w.style.background = picked ? ACCENT : i === hover ? WASH : 'transparent';
          w.style.color = picked ? '#fff' : INK;
        });
      });
    },
  },
  {
    n: 36,
    name: 'Rubber Band',
    hint: 'move away from the dot',
    mount(ctx) {
      const ax = ctx.w * 0.2;
      const ay = ctx.h * 0.5;
      const svg = ctx.svgLayer();
      const line = ctx.svg('line', { 'stroke-linecap': 'round' }, svg);
      line.style.stroke = ACCENT;
      ctx.dot(9, ACCENT, ctx.stage, { transform: `translate(${ax}px, ${ay}px) translate(-50%, -50%)` });
      // Spring toward the pointer; with the pointer away it settles back by the anchor.
      const end = { x: ax + 14, y: ay, vx: 0, vy: 0 };
      ctx.loop((dt) => {
        const tx = ctx.p.inside ? ctx.p.x : ax + 14;
        const ty = ctx.p.inside ? ctx.p.y : ay;
        const K = 220;
        const DAMP = 13;
        end.vx += ((tx - end.x) * K - end.vx * DAMP) * dt;
        end.vy += ((ty - end.y) * K - end.vy * DAMP) * dt;
        end.x += end.vx * dt;
        end.y += end.vy * dt;
        const len = Math.hypot(end.x - ax, end.y - ay);
        // The band thins as it stretches.
        line.style.strokeWidth = String(Math.max(1, 4 - len / 90));
        line.setAttribute('x1', ax);
        line.setAttribute('y1', ay);
        line.setAttribute('x2', end.x);
        line.setAttribute('y2', end.y);
      });
    },
  },
];
