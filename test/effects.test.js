import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

// jsdom has no layout, so give every element a fixed size, and stub the Web Animations API.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const { window } = dom;
for (const k of ['document', 'CustomEvent', 'MouseEvent']) globalThis[k] = window[k];
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get: () => 320 });
Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { get: () => 160 });
window.Element.prototype.getBoundingClientRect = function () {
  return { left: 0, top: 0, right: 320, bottom: 160, width: 320, height: 160 };
};
window.Element.prototype.animate = function () {
  const a = { onfinish: null };
  setTimeout(() => a.onfinish?.(), 5);
  return a;
};

const { createContext } = await import('../src/core.js');
const { effects } = await import('../src/effects/index.js');

const fire = (el, type, x, y) =>
  el.dispatchEvent(new window.MouseEvent(type, { clientX: x, clientY: y, bubbles: type !== 'pointerenter' && type !== 'pointerleave' }));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('the registry holds effects 1 to 36 once each, with names and hints', () => {
  assert.deepEqual(
    effects.map((e) => e.n),
    Array.from({ length: 36 }, (_, i) => i + 1),
  );
  assert.equal(new Set(effects.map((e) => e.name)).size, 36);
  for (const e of effects) {
    assert.ok(e.name && e.hint, `effect ${e.n} needs a name and a hint`);
    assert.equal(typeof e.mount, 'function');
  }
});

for (const fx of effects) {
  test(`${String(fx.n).padStart(2, '0')} ${fx.name}: runs, reacts to the pointer, and leaves nothing behind`, async () => {
    const stage = document.createElement('div');
    document.body.append(stage);
    const errors = [];
    const onError = (e) => errors.push(e.error ?? e.message);
    window.addEventListener('error', onError);

    const ctx = createContext(stage);
    fx.mount(ctx);

    fire(stage, 'pointerenter', 40, 40);
    for (let i = 0; i < 12; i++) fire(stage, 'pointermove', 40 + i * 20, 60 + (i % 3) * 10);
    fire(stage, 'pointerdown', 160, 80);
    await wait(40);
    fire(stage, 'pointermove', 200, 100);
    await wait(40);
    fire(stage, 'pointerup', 200, 100);
    fire(stage, 'pointerleave', 400, 400);
    await wait(40);

    assert.deepEqual(errors, []);
    ctx.dispose();
    window.removeEventListener('error', onError);
    assert.equal(stage.childElementCount, 0, 'dispose() must remove every element the effect added');
    stage.remove();
  });
}

test('hold to fill announces completion on the stage', async () => {
  const fx = effects.find((e) => e.n === 29);
  const stage = document.createElement('div');
  document.body.append(stage);
  const ctx = createContext(stage);
  fx.mount(ctx);
  let done = 0;
  stage.addEventListener('fx:hold-complete', () => done++);
  fire(stage, 'pointerenter', 100, 80);
  fire(stage, 'pointerdown', 100, 80);
  await wait(1200);
  assert.equal(done, 1, 'completes once while held');
  fire(stage, 'pointerup', 100, 80);
  ctx.dispose();
});

test('after dispose, pointer events no longer change the tracked position', () => {
  const stage = document.createElement('div');
  document.body.append(stage);
  const ctx = createContext(stage);
  fire(stage, 'pointermove', 50, 50);
  assert.equal(ctx.p.x, 50);
  ctx.dispose();
  fire(stage, 'pointermove', 90, 90);
  assert.equal(ctx.p.x, 50);
});
