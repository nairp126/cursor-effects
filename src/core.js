// Shared helpers for every effect. An effect is `{ n, name, hint, mount(ctx) }`.
// `createContext(stage)` tracks the pointer inside `stage` and records every
// element, listener and timer an effect creates, so `ctx.dispose()` removes all of it.

export const INK = 'var(--fx-ink, #17212B)';
export const ACCENT = 'var(--fx-accent, #C8402A)';
export const MUTED = 'var(--fx-muted, #7A8290)';
export const PAPER = 'var(--fx-paper, #F4EFE6)';
export const WASH = 'color-mix(in srgb, var(--fx-accent, #C8402A) 22%, transparent)';

export const ARROW_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" style="display:block"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#17212B" stroke-width="1.5" stroke-linejoin="round"/></svg>';

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Frame-rate independent smoothing factor: `k` is the per-frame factor at 60 fps. */
export const damp = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
/** Moves angle `a` toward `b` by `t` along the shortest way round. */
export const lerpAngle = (a, b, t) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

let uid = 0;
export const uniqueId = (prefix = 'fx') => `${prefix}-${++uid}`;

/** Centres `e` on (x, y); `extra` is appended to the transform (rotate, scale...). */
export function place(e, x, y, extra = '') {
  e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) ${extra}`;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function createContext(stage) {
  const undo = [];
  const p = {
    x: stage.clientWidth / 2,
    y: stage.clientHeight / 2,
    px: stage.clientWidth / 2,
    py: stage.clientHeight / 2,
    vx: 0,
    vy: 0,
    inside: false,
    down: false,
  };
  const stageRect = () => stage.getBoundingClientRect();

  const ctx = {
    stage,
    p,
    get w() {
      return stage.clientWidth;
    },
    get h() {
      return stage.clientHeight;
    },

    /** Absolutely positioned element, removed on dispose. Ignores pointer events by default. */
    el(tag = 'div', css = {}, parent = stage, text) {
      const e = document.createElement(tag);
      Object.assign(e.style, { position: 'absolute', left: '0', top: '0', pointerEvents: 'none' }, css);
      if (text !== undefined) e.textContent = text;
      parent.appendChild(e);
      undo.push(() => e.remove());
      return e;
    },
    html(css, markup, parent = stage) {
      const e = ctx.el('div', css, parent);
      e.innerHTML = markup;
      return e;
    },
    dot(size, color, parent = stage, extra = {}) {
      return ctx.el(
        'div',
        { width: `${size}px`, height: `${size}px`, borderRadius: '50%', background: color, ...extra },
        parent,
      );
    },
    svg(tag, attrs = {}, parent = stage) {
      const e = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
      parent.appendChild(e);
      undo.push(() => e.remove());
      return e;
    },
    /** A full-size SVG drawing surface. */
    svgLayer(parent = stage) {
      const s = ctx.svg('svg', { width: '100%', height: '100%' }, parent);
      Object.assign(s.style, { position: 'absolute', left: '0', top: '0', overflow: 'visible', pointerEvents: 'none' });
      return s;
    },
    /** Full-size container that fades in while the pointer is over the stage. */
    layer() {
      const l = ctx.el('div', {
        width: '100%',
        height: '100%',
        opacity: '0',
        transition: 'opacity 150ms ease-out',
      });
      ctx.on(stage, 'pointerenter', () => (l.style.opacity = '1'));
      ctx.on(stage, 'pointerleave', () => (l.style.opacity = '0'));
      return l;
    },

    on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      undo.push(() => target.removeEventListener(type, fn, opts));
    },
    /** Calls `fn(dt seconds, time ms)` every frame until dispose. */
    loop(fn) {
      let id = 0;
      let last = performance.now();
      const tick = (t) => {
        const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
        last = t;
        fn(dt, t);
        id = requestAnimationFrame(tick);
      };
      id = requestAnimationFrame(tick);
      undo.push(() => cancelAnimationFrame(id));
    },
    after(ms, fn) {
      const id = setTimeout(fn, ms);
      undo.push(() => clearTimeout(id));
    },
    cleanup(fn) {
      undo.push(fn);
    },

    /** Animates `e` with the Web Animations API, then removes it. Removes at once if unsupported. */
    fade(e, frames, opts = {}) {
      if (typeof e.animate !== 'function') {
        e.remove();
        return;
      }
      const a = e.animate(frames, { fill: 'forwards', easing: 'ease-out', ...opts });
      a.onfinish = () => e.remove();
    },
    /** An expanding ring, for clicks and pulses. */
    ring(x, y, { size = 90, color = ACCENT, duration = 650 } = {}) {
      const r = ctx.el('div', {
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        border: `1.5px solid ${color}`,
        boxSizing: 'border-box',
      });
      place(r, x, y);
      ctx.fade(
        r,
        [
          { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.1)`, opacity: 0.8 },
          { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1)`, opacity: 0 },
        ],
        { duration },
      );
      return r;
    },

    /** Box of `elm` in stage coordinates. */
    rel(elm) {
      const a = elm.getBoundingClientRect();
      const s = stageRect();
      return {
        x: a.left - s.left,
        y: a.top - s.top,
        w: a.width,
        h: a.height,
        cx: a.left - s.left + a.width / 2,
        cy: a.top - s.top + a.height / 2,
      };
    },
    /** True while the pointer is inside the stage and over `elm` (plus `pad` pixels). */
    over(elm, pad = 0) {
      if (!p.inside) return false;
      const b = ctx.rel(elm);
      return p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
    },

    dispose() {
      while (undo.length) undo.pop()();
    },
  };

  const track = (e) => {
    const r = stageRect();
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
  };
  ctx.on(stage, 'pointerenter', (e) => {
    track(e);
    p.px = p.x;
    p.py = p.y;
    p.inside = true;
  });
  ctx.on(stage, 'pointermove', (e) => {
    track(e);
    p.inside = true;
  });
  ctx.on(stage, 'pointerdown', (e) => {
    track(e);
    p.down = true;
    p.inside = true;
  });
  ctx.on(stage, 'pointerup', () => (p.down = false));
  ctx.on(stage, 'pointercancel', () => (p.down = false));
  ctx.on(stage, 'pointerleave', () => {
    p.inside = false;
    p.down = false;
  });
  // Smoothed pointer velocity in px/s.
  ctx.loop((dt) => {
    p.vx = lerp(p.vx, (p.x - p.px) / dt, 0.35);
    p.vy = lerp(p.vy, (p.y - p.py) / dt, 0.35);
    p.px = p.x;
    p.py = p.y;
  });
  return ctx;
}
