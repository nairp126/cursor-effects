import { ACCENT, INK, MUTED, clamp } from '../core.js';
import { FONT, calm, live } from '../transitions/ui.js';

const LIMIT = 54; // how far the card can travel from the middle before it meets the edge
const REACH = 90; // the most it can be pulled past the edge, however hard you pull
const GIVE = 0.55; // 0 to 1: how quickly resistance builds up past the edge
const SPRING = 220;
const DAMP = 22;
const STEP = 30; // arrow key step

/** The distance shown for a pull of `d` past the edge: it keeps growing but never passes REACH. */
export const soften = (d) => (1 - 1 / ((d * GIVE) / REACH + 1)) * REACH;
/** The pull that produces a shown distance `y` (the inverse of `soften`). */
const harden = (y) => (REACH / GIVE) * (1 / (1 - y / REACH) - 1);
/** Where the card shows for an unrestrained position `raw`. */
export const band = (raw) => (raw < -LIMIT ? -LIMIT - soften(-LIMIT - raw) : raw > LIMIT ? LIMIT + soften(raw - LIMIT) : raw);

/**
 * "A hard stop feels broken, resistance feels real." Drag the card sideways: past the edge it keeps following but
 * harder and harder, and when you let go it springs back. The arrow keys move it within the limits.
 */
export const rubberBand = {
  n: 4,
  name: 'Rubber Band',
  hint: 'drag past the edge',
  mount(ctx) {
    const track = ctx.el('div', { left: '50%', top: '50%', width: `${LIMIT * 2 + 70}px`, height: '88px', marginLeft: `${-(LIMIT * 2 + 70) / 2}px`, marginTop: '-44px', border: `1.5px dashed ${MUTED}`, borderRadius: '14px' });
    const card = live(
      ctx,
      'div',
      { position: 'absolute', left: '50%', top: '50%', width: '70px', height: '70px', marginLeft: '-35px', marginTop: '-35px', borderRadius: '10px', background: INK, color: '#fff', cursor: 'grab', font: `600 11px/1 ${FONT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', touchAction: 'none' },
      ctx.stage,
    );
    card.textContent = 'drag';
    card.tabIndex = 0;
    card.setAttribute('role', 'slider');
    card.setAttribute('aria-label', 'Drag card');
    card.setAttribute('aria-valuemin', String(-LIMIT));
    card.setAttribute('aria-valuemax', String(LIMIT));
    track.setAttribute('aria-hidden', 'true');

    let pos = 0;
    let vel = 0;
    let raw0 = 0;
    let x0 = 0;
    let dragging = false;
    let rest = null; // the edge the card springs back to after being let go past it
    const render = () => {
      card.style.transform = `translateX(${pos}px)`;
      card.style.background = Math.abs(pos) > LIMIT ? ACCENT : INK;
      card.setAttribute('aria-valuenow', String(Math.round(clamp(pos, -LIMIT, LIMIT))));
    };
    const start = (x) => {
      dragging = true;
      rest = null;
      vel = 0;
      x0 = x;
      // Pick up from where the card is shown, even if it is mid-spring past the edge.
      raw0 = pos > LIMIT ? LIMIT + harden(pos - LIMIT) : pos < -LIMIT ? -LIMIT - harden(-LIMIT - pos) : pos;
      card.style.cursor = 'grabbing';
    };
    const release = () => {
      if (!dragging) return;
      dragging = false;
      card.style.cursor = 'grab';
      const edge = clamp(pos, -LIMIT, LIMIT);
      if (edge === pos) return; // let go inside the limits: nothing to spring back from
      if (calm()) {
        pos = edge;
        render();
      } else {
        rest = edge;
      }
    };
    ctx.on(card, 'pointerdown', (e) => {
      card.setPointerCapture?.(e.pointerId);
      start(e.clientX);
    });
    ctx.on(card, 'pointermove', (e) => {
      if (!dragging) return;
      pos = band(raw0 + e.clientX - x0);
      render();
    });
    ctx.on(card, 'pointerup', release);
    ctx.on(card, 'pointercancel', release);
    ctx.on(card, 'keydown', (e) => {
      const d = e.key === 'ArrowLeft' ? -STEP : e.key === 'ArrowRight' ? STEP : 0;
      if (!d) return;
      e.preventDefault();
      rest = null;
      vel = 0;
      pos = clamp(pos + d, -LIMIT, LIMIT);
      render();
    });
    ctx.loop((dt) => {
      if (dragging || rest === null) return;
      // Aim at the edge it was let go past, not at the nearest point to now: the spring overshoots back inside the limits.
      vel += ((rest - pos) * SPRING - vel * DAMP) * dt;
      pos += vel * dt;
      if (Math.abs(rest - pos) < 0.05 && Math.abs(vel) < 1) {
        pos = rest;
        vel = 0;
        rest = null;
      }
      render();
    });
    render();
  },
};
