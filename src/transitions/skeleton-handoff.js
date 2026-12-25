import { ACCENT, INK, MUTED } from '../core.js';
import { FONT, calm, row } from './ui.js';

const CARD_W = 196;
const CARD_H = 76;
const SHIMMER_PERIOD = 1.1; // seconds for the shimmer to cross the card while loading
const LOADING_MS = 1500; // how long the skeleton shows before the content arrives
const REVEAL_SPEED = 220; // % of the card width per second once the content is arriving
const HOLD_MS = 1600; // how long the loaded card stays before the demo restarts
const SOFT = 8; // softness of the reveal edge, in % of the card width
const GREY = 'color-mix(in srgb, var(--fx-ink, #17212B) 11%, transparent)';

// One layout, drawn three times: the real content, the grey skeleton, and a light copy that forms the shimmer.
function drawLayout(ctx, parent, kind) {
  const solid = kind === 'content';
  const paint = kind === 'shine' ? 'rgba(255,255,255,0.85)' : GREY;
  const avatar = ctx.el(
    'div',
    { left: '12px', top: '14px', width: '44px', height: '44px', borderRadius: '50%', background: solid ? ACCENT : paint },
    parent,
  );
  const line = (top, width, height, text, color, weight) =>
    ctx.el(
      'div',
      {
        left: '68px',
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: '5px',
        background: solid ? 'transparent' : paint,
        font: `${weight} ${height - 2}px/${height}px ${FONT}`,
        color,
        whiteSpace: 'nowrap',
      },
      parent,
      solid ? text : undefined,
    );
  line(18, 100, 14, 'Unit 4417', INK, 600);
  line(40, 70, 11, 'Wiped · 12 min', MUTED, 500);
  return avatar;
}

const bandMask = (x) => `linear-gradient(90deg, transparent ${x - 18}%, #000 ${x}%, transparent ${x + 18}%)`;
const showLeftOf = (x) => `linear-gradient(90deg, #000 ${x - SOFT}%, transparent ${x + SOFT}%)`;
const showRightOf = (x) => `linear-gradient(90deg, transparent ${x - SOFT}%, #000 ${x + SOFT}%)`;
function mask(e, value) {
  e.style.maskImage = value;
  e.style.webkitMaskImage = value;
}

/**
 * Loading is a grey skeleton with a shimmer sweeping over it. When the content is ready the shimmer does not
 * stop: its band becomes the edge that wipes the skeleton away and the real content in, with no hard swap.
 */
export const skeletonHandoff = {
  n: 5,
  name: 'Skeleton Handoff',
  hint: 'click to reload',
  mount(ctx) {
    const r = row(ctx);
    const card = ctx.el(
      'div',
      {
        position: 'relative',
        width: `${CARD_W}px`,
        height: `${CARD_H}px`,
        border: `1px solid ${GREY}`,
        borderRadius: '12px',
        background: '#fff',
        overflow: 'hidden',
        pointerEvents: 'auto',
        cursor: 'pointer',
      },
      r,
    );
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', 'Reload the card');
    const full = { width: '100%', height: '100%' };
    const content = ctx.el('div', full, card);
    const skel = ctx.el('div', full, card);
    const shine = ctx.el('div', full, skel);
    drawLayout(ctx, content, 'content');
    drawLayout(ctx, skel, 'skeleton');
    drawLayout(ctx, shine, 'shine');

    let phase = 'loading';
    let t0 = performance.now();
    let x = -20;
    let revealedAt = 0;

    const render = () => {
      if (phase === 'loading') {
        mask(content, showLeftOf(-40));
        mask(skel, showRightOf(-40));
        mask(shine, bandMask(x));
      } else {
        mask(content, showLeftOf(x));
        mask(skel, showRightOf(x));
        mask(shine, bandMask(x));
      }
    };
    const reset = () => {
      phase = 'loading';
      t0 = performance.now();
      x = -20;
    };
    const reveal = () => {
      if (phase !== 'loading') return;
      phase = 'revealing';
      if (calm()) x = 140;
    };
    const reload = () => (phase === 'loaded' || phase === 'revealing' ? reset() : reveal());
    ctx.on(card, 'click', reload);
    ctx.on(card, 'keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), reload()));

    ctx.loop((dt, now) => {
      if (phase === 'loading') {
        x = ((((now - t0) / 1000) / SHIMMER_PERIOD) % 1) * 140 - 20;
        if (now - t0 > LOADING_MS) reveal();
      } else if (phase === 'revealing') {
        x += dt * REVEAL_SPEED;
        if (x > 100 + SOFT + 20) {
          phase = 'loaded';
          revealedAt = now;
          ctx.stage.dispatchEvent(new CustomEvent('fx:loaded'));
        }
      } else if (now - revealedAt > HOLD_MS) {
        reset();
      }
      render();
    });
  },
};
