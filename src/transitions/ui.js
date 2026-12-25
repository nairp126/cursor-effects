// Small helpers shared by the transitions. They build on `createContext` from ../core.js.
import { INK, prefersReducedMotion } from '../core.js';

export const FONT = 'var(--fx-font, system-ui, sans-serif)';
export const easeOut = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** True when the system asks for less motion. Every transition checks this and jumps straight to its end state. */
export const calm = () => prefersReducedMotion();
/** A duration in ms, or 0 when motion is reduced. */
export const ms = (n) => (calm() ? 0 : n);

/** Full-size flex box that centres whatever you put in it. */
export function row(ctx, css = {}) {
  return ctx.el('div', {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...css,
  });
}

/** Like `ctx.el`, but in normal flow and clickable (controls need pointer events and keyboard focus). */
export function live(ctx, tag, css = {}, parent, text) {
  const e = ctx.el(tag, { position: 'relative', ...css }, parent, text);
  e.style.pointerEvents = 'auto';
  return e;
}

export const buttonCss = (extra = {}) => ({
  font: `600 13px/1 ${FONT}`,
  border: '0',
  borderRadius: '10px',
  cursor: 'pointer',
  color: '#fff',
  background: INK,
  height: '40px',
  padding: '0 18px',
  ...extra,
});

/** Web Animations helper that does nothing (and returns null) when motion is reduced or unsupported. */
export function animate(el, frames, opts) {
  if (typeof el.animate !== 'function' || calm()) return null;
  return el.animate(frames, opts);
}

/** Square-ish centred box for a label: used to stack two labels exactly on top of each other. */
export const fillBox = {
  left: '0',
  top: '0',
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

/** Text for screen readers only: still read out, never seen. */
export const srOnly = { width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
