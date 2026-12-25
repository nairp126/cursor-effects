import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fire, key, wait, window } from './dom.js';

const { createContext } = await import('../src/core.js');
const { tips } = await import('../src/tips/index.js');
const { band, soften } = await import('../src/tips/rubber-band.js');

const byN = (n) => tips.find((t) => t.n === n);
function setup(n) {
  const stage = document.createElement('div');
  document.body.append(stage);
  const ctx = createContext(stage);
  byN(n).mount(ctx);
  return { stage, ctx, done: () => (ctx.dispose(), stage.remove()) };
}

test('the registry holds tips 1 to 6 once each, with names and hints', () => {
  assert.deepEqual(tips.map((t) => t.n), [1, 2, 3, 4, 5, 6]);
  assert.equal(new Set(tips.map((t) => t.name)).size, 6);
  for (const t of tips) {
    assert.ok(t.name && t.hint, `tip ${t.n} needs a name and a hint`);
    assert.equal(typeof t.mount, 'function');
  }
});

for (const t of tips) {
  test(`${String(t.n).padStart(2, '0')} ${t.name}: runs, reacts to input, and leaves nothing behind`, async () => {
    const { stage, ctx } = setup(t.n);
    const errors = [];
    const onError = (e) => errors.push(e.error ?? e.message);
    window.addEventListener('error', onError);
    fire(stage, 'pointerenter', 40, 40);
    for (let i = 0; i < 8; i++) fire(stage, 'pointermove', 40 + i * 20, 60);
    for (const b of stage.querySelectorAll('button, [role="button"]')) b.click();
    key(stage, 'keydown', 'Escape');
    await wait(40);
    assert.deepEqual(errors, []);
    window.removeEventListener('error', onError);
    ctx.dispose();
    assert.equal(stage.childElementCount, 0, 'dispose() must remove every element the tip added');
    stage.remove();
  });
}

test('pulse to confirm says Saved, tells a screen reader, fires an event, then goes back', async () => {
  const { stage, done } = setup(1);
  const btn = stage.querySelector('button');
  let fired = 0;
  stage.addEventListener('fx:saved', () => fired++);
  assert.equal(btn.textContent, 'Save');
  btn.click();
  assert.equal(btn.textContent, 'Saved');
  assert.equal(stage.querySelector('[role="status"]').textContent, 'Saved');
  assert.equal(btn.getAttribute('aria-disabled'), 'true');
  btn.click(); // ignored while saved
  assert.equal(fired, 1);
  await wait(2100);
  assert.equal(btn.textContent, 'Save');
  assert.equal(stage.querySelector('[role="status"]').textContent, '');
  done();
});

test('expand the same element: one card opens and closes, and Escape closes it', () => {
  const { stage, done } = setup(2);
  const swatch = stage.querySelector('button');
  const card = swatch.parentElement;
  const closedWidth = card.style.width;
  assert.equal(swatch.getAttribute('aria-expanded'), 'false');
  swatch.click();
  assert.equal(swatch.getAttribute('aria-expanded'), 'true');
  assert.notEqual(card.style.width, closedWidth, 'the same card grows');
  assert.equal(stage.querySelectorAll('[aria-expanded]').length, 1, 'there is still just one such element');
  key(stage, 'keydown', 'Escape');
  assert.equal(swatch.getAttribute('aria-expanded'), 'false');
  assert.equal(card.style.width, closedWidth);
  done();
});

test('icon crossfade swaps which icon shows, with blur, and the label follows', async () => {
  const { stage, done } = setup(3);
  const btn = stage.querySelector('button');
  const [copy, check] = btn.querySelectorAll('span');
  assert.equal(btn.getAttribute('aria-label'), 'Copy');
  assert.equal(copy.style.opacity, '1');
  assert.equal(check.style.opacity, '0');
  assert.match(check.style.filter, /blur\(4px\)/);
  btn.click();
  assert.equal(btn.getAttribute('aria-label'), 'Copied');
  assert.equal(copy.style.opacity, '0');
  assert.match(copy.style.filter, /blur\(4px\)/);
  assert.equal(check.style.opacity, '1');
  await wait(1700);
  assert.equal(btn.getAttribute('aria-label'), 'Copy');
  done();
});

test('rubber band: resistance builds but never passes the reach, and is invertible', () => {
  assert.equal(band(0), 0);
  assert.equal(band(54), 54);
  assert.equal(band(-54), -54);
  let last = band(54);
  for (const raw of [60, 90, 150, 300, 3000]) {
    const shown = band(raw);
    assert.ok(shown > last, 'keeps moving as you pull');
    assert.ok(shown < 54 + 90, 'never passes the reach');
    assert.ok(shown - 54 < raw - 54, 'always moves less than the pull');
    last = shown;
  }
  assert.equal(band(-200), -band(200));
  assert.ok(soften(10) < 10);
});

test('rubber band: dragging past the edge follows it harder, and letting go springs back', async () => {
  const { stage, done } = setup(4);
  const card = stage.querySelector('[role="slider"]');
  fire(card, 'pointerdown', 100, 80);
  fire(card, 'pointermove', 300, 80); // pulled 200 px
  const shown = parseFloat(card.style.transform.match(/-?[\d.]+/)[0]);
  assert.ok(shown > 54 && shown < 54 + 90, `shown ${shown} should be past the edge but held back`);
  fire(card, 'pointerup', 300, 80);
  await wait(1500);
  const rest = parseFloat(card.style.transform.match(/-?[\d.]+/)[0]);
  assert.equal(rest, 54, 'settles on the edge');
  key(card, 'keydown', 'ArrowLeft');
  assert.equal(parseFloat(card.style.transform.match(/-?[\d.]+/)[0]), 24);
  done();
});

test('mask reveal wipes each piece in, and replays on click', () => {
  const calls = [];
  const original = window.Element.prototype.animate;
  window.Element.prototype.animate = function (frames, opts) {
    calls.push({ frames, opts });
    return original.call(this);
  };
  const { stage, done } = setup(5);
  assert.equal(calls.length, 3, 'three pieces on mount');
  assert.ok(calls.every((c) => c.frames[0].clipPath && c.frames[1].clipPath), 'each is a mask, not a fade');
  assert.deepEqual(calls.map((c) => c.opts.delay), [0, 120, 240]);
  stage.querySelector('button').click();
  assert.equal(calls.length, 6);
  window.Element.prototype.animate = original;
  done();
});

test('stage the focus: opening dims the rest and moves focus in; closing returns it', async () => {
  const { stage, done } = setup(6);
  const [open, cancel, save] = stage.querySelectorAll('button');
  const dialog = stage.querySelector('[role="dialog"]');
  const field = stage.querySelector('input');
  const scrim = dialog.previousElementSibling;
  assert.equal(dialog.style.visibility, 'hidden');
  assert.equal(scrim.style.opacity, '0');
  open.click();
  assert.equal(dialog.style.visibility, 'visible');
  assert.equal(dialog.getAttribute('aria-modal'), 'true');
  assert.ok(Number(scrim.style.opacity) > 0, 'the page behind is dimmed');
  assert.equal(document.activeElement, field);
  key(stage, 'keydown', 'Escape');
  assert.equal(scrim.style.opacity, '0');
  assert.equal(document.activeElement, open);
  await wait(300);
  assert.equal(dialog.style.visibility, 'hidden');
  // Saving reports the new name.
  let name = null;
  stage.addEventListener('fx:renamed', (e) => (name = e.detail));
  open.click();
  field.value = 'Batch 7';
  save.click();
  assert.equal(name, 'Batch 7');
  cancel.click();
  done();
});
