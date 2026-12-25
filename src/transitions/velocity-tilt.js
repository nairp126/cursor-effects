import { INK, clamp, place } from '../core.js';
import { FONT, calm } from './ui.js';

const W = 104;
const H = 46;
const TILT_PER_PX_S = 1 / 35; // degrees of tilt per px/s of pointer speed
const MAX_DEG = 28;
const SPRING = 190; // stiffness: how hard the tilt is pulled toward its target
const DAMPING = 13; // lower = more overshoot
const FOLLOW = 0.5; // how tightly the bubble follows the pointer while dragged (per 60 fps frame)
const HOME = 0.07; // how fast it drifts back to the middle after you let go

/**
 * The bubble swings with how fast you drag it: tilt follows the pointer's speed, through a spring so it
 * overshoots and settles. Let go and it drifts back to the middle.
 */
export const velocityTilt = {
  n: 9,
  name: 'Velocity Tilt',
  hint: 'drag the bubble',
  mount(ctx) {
    let x = ctx.w / 2;
    let y = ctx.h / 2;
    let angle = 0;
    let spin = 0; // angular velocity
    let grabbed = null; // { dx, dy } between the pointer and the bubble's centre when grabbed

    const bubble = ctx.el(
      'div',
      {
        width: `${W}px`,
        height: `${H}px`,
        borderRadius: '16px',
        background: INK,
        color: '#fff',
        font: `600 13px/${H}px ${FONT}`,
        textAlign: 'center',
        cursor: 'grab',
        pointerEvents: 'auto',
        touchAction: 'none',
        willChange: 'transform',
      },
      ctx.stage,
      'drag me',
    );
    place(bubble, x, y);

    ctx.on(bubble, 'pointerdown', (e) => {
      if (e.button !== 0) return;
      grabbed = { dx: x - ctx.p.x, dy: y - ctx.p.y };
      bubble.style.cursor = 'grabbing';
    });
    const release = () => {
      grabbed = null;
      bubble.style.cursor = 'grab';
    };
    ctx.on(ctx.stage, 'pointerup', release);
    ctx.on(ctx.stage, 'pointercancel', release);
    ctx.on(ctx.stage, 'pointerleave', release);

    ctx.loop((dt) => {
      if (grabbed) {
        const k = 1 - Math.pow(1 - FOLLOW, dt * 60);
        x += (clamp(ctx.p.x + grabbed.dx, W / 2, ctx.w - W / 2) - x) * k;
        y += (clamp(ctx.p.y + grabbed.dy, H / 2, ctx.h - H / 2) - y) * k;
      } else {
        const k = 1 - Math.pow(1 - HOME, dt * 60);
        x += (ctx.w / 2 - x) * k;
        y += (ctx.h / 2 - y) * k;
      }
      // Tilt follows the speed the bubble itself is moving, pushed through a spring.
      const target = calm() ? 0 : clamp((grabbed ? ctx.p.vx : 0) * TILT_PER_PX_S, -MAX_DEG, MAX_DEG);
      spin += ((target - angle) * SPRING - spin * DAMPING) * dt;
      angle += spin * dt;
      place(bubble, x, y, `rotate(${angle.toFixed(2)}deg)`);
    });
  },
};
