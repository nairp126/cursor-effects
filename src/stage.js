// Builds the grid of stages for a list of effects or transitions, and runs each one only while it is on screen.
import { createContext, prefersReducedMotion } from './core.js';

/**
 * @param {Array<{n:number,name:string,hint:string,mount:Function}>} items
 * @param {{ label: string, reducedMotion: 'off' | 'adapt' }} opts
 *   `off`: with reduced motion the items are not started (cursor effects are pure decoration).
 *   `adapt`: they still run, and each one jumps to its end state instead of animating (they are controls).
 */
export function renderGrid(items, { label, reducedMotion }) {
  const grid = document.getElementById('grid');
  const note = document.getElementById('note');
  const reduced = prefersReducedMotion();
  const touchOnly = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
  const skip = reduced && reducedMotion === 'off';

  if (reduced || (touchOnly && reducedMotion === 'off')) {
    note.hidden = false;
    note.textContent = reduced
      ? reducedMotion === 'off'
        ? 'Your system asks for reduced motion, so the effects are switched off. Turn that setting off to see them.'
        : 'Your system asks for reduced motion, so each control jumps straight to its end state instead of animating.'
      : 'These effects follow a mouse or pen. On touch they respond only while you drag.';
  }

  for (const item of items) {
    const cell = document.createElement('section');
    cell.className = 'cell';
    cell.innerHTML = `<div class="cell-head"><span>${String(item.n).padStart(2, '0')}</span><span>${item.hint}</span></div>`;
    const stage = document.createElement('div');
    stage.className = 'stage';
    // Cursor effects are decoration, so the stage is an image. Transitions are controls, so the stage is a group.
    stage.setAttribute('role', reducedMotion === 'off' ? 'img' : 'group');
    stage.setAttribute('aria-label', `${item.name} ${label} demo`);
    const name = document.createElement('div');
    name.className = 'cell-name';
    name.textContent = item.name;
    cell.append(stage, name);
    grid.append(cell);

    if (skip) continue;

    let ctx = null;
    const start = () => {
      if (ctx) return;
      ctx = createContext(stage);
      item.mount(ctx);
    };
    const stop = () => {
      ctx?.dispose();
      ctx = null;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: '80px' }).observe(stage);
    } else {
      start();
    }
  }
}
