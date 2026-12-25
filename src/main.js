import { createContext, prefersReducedMotion } from './core.js';
import { effects } from './effects/index.js';

const grid = document.getElementById('grid');
const note = document.getElementById('note');
const reduced = prefersReducedMotion();
const touchOnly = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;

if (reduced || touchOnly) {
  note.hidden = false;
  note.textContent = reduced
    ? 'Your system asks for reduced motion, so the effects are switched off. Turn that setting off to see them.'
    : 'These effects follow a mouse or pen. On touch they respond only while you drag.';
}

for (const fx of effects) {
  const cell = document.createElement('section');
  cell.className = 'cell';
  cell.innerHTML = `<div class="cell-head"><span>${String(fx.n).padStart(2, '0')}</span><span>${fx.hint}</span></div>`;
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', `${fx.name} cursor effect demo`);
  const name = document.createElement('div');
  name.className = 'cell-name';
  name.textContent = fx.name;
  cell.append(stage, name);
  grid.append(cell);

  if (reduced) continue;

  // Only run effects that are on screen.
  let ctx = null;
  const start = () => {
    if (ctx) return;
    ctx = createContext(stage);
    fx.mount(ctx);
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
