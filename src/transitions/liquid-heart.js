import { ACCENT, INK, uniqueId } from '../core.js';
import { calm, live, row } from './ui.js';

const HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const EMPTY_Y = 22.5; // y of the liquid surface when empty (below the heart)
const FULL_Y = 2; // ...and when full (above it)
const SETTLED_RIPPLE = 0.22; // the small wobble that stays once it has settled
const SLOSH_DECAY = 2.2; // per second

/**
 * A heart that fills like a glass: the level springs up past full and back, and the surface sloshes before it
 * settles. The liquid is a sine wave clipped to the heart. Click again to empty it. It is a real toggle button,
 * so Enter and Space work too.
 */
export const liquidHeart = {
  n: 10,
  name: 'Liquid Heart',
  hint: 'click',
  mount(ctx) {
    const r = row(ctx);
    const btn = live(ctx, 'button', { width: '84px', height: '84px', border: '0', background: 'transparent', padding: '0', cursor: 'pointer' }, r);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Like');
    const clip = uniqueId('fx-heart');
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="84" height="84" style="display:block;overflow:visible"><defs><clipPath id="${clip}"><path d="${HEART}"/></clipPath></defs><g clip-path="url(#${clip})"><path class="liquid" fill="${ACCENT}"/></g><path d="${HEART}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    const liquid = btn.querySelector('.liquid');

    let target = 0;
    let level = 0;
    let vel = 0;
    let slosh = 0;
    let phase = 0;

    const draw = (amp) => {
      const surface = EMPTY_Y + (FULL_Y - EMPTY_Y) * level;
      let d = `M-2 28 L-2 ${surface.toFixed(2)}`;
      for (let x = -2; x <= 26; x += 1) {
        const y = surface + amp * Math.sin(x * 0.62 + phase) + amp * 0.35 * Math.sin(x * 1.4 - phase * 1.3);
        d += ` L${x} ${y.toFixed(2)}`;
      }
      liquid.setAttribute('d', `${d} L26 28 Z`);
    };
    draw(0);

    ctx.on(btn, 'click', () => {
      target = target ? 0 : 1;
      btn.setAttribute('aria-pressed', String(target === 1));
      btn.dataset.state = target ? 'filled' : 'empty';
      if (calm()) {
        level = target;
        draw(0);
      } else {
        slosh = 1;
      }
    });

    ctx.loop((dt) => {
      if (calm()) return;
      // A spring on the level, so it overshoots a little and comes back: that is the slosh.
      vel += ((target - level) * 70 - vel * 6.5) * dt;
      level += vel * dt;
      slosh *= Math.exp(-SLOSH_DECAY * dt);
      phase += dt * (5 + slosh * 6);
      draw(SETTLED_RIPPLE + slosh * 1.7);
    });
  },
};
