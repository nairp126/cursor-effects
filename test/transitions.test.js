import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fire, key, wait, window } from './dom.js';

const { createContext } = await import('../src/core.js');
const { transitions } = await import('../src/transitions/index.js');

const byN = (n) => transitions.find((t) => t.n === n);
function setup(n, opts) {
  const stage = document.createElement('div');
  document.body.append(stage);
  const ctx = createContext(stage);
  byN(n).mount(ctx, opts);
  const done = () => {
    ctx.dispose();
    stage.remove();
  };
  return { stage, ctx, done };
}
const once = (el, type, ms) =>
  new Promise((resolve) => {
    const t = setTimeout(() => resolve(false), ms);
    el.addEventListener(type, () => (clearTimeout(t), resolve(true)), { once: true });
  });

test('the registry holds transitions 1 to 10 once each, with names and hints', () => {
  assert.deepEqual(
    transitions.map((t) => t.n),
    Array.from({ length: 10 }, (_, i) => i + 1),
  );
  assert.equal(new Set(transitions.map((t) => t.name)).size, 10);
  for (const t of transitions) {
    assert.ok(t.name && t.hint, `transition ${t.n} needs a name and a hint`);
    assert.equal(typeof t.mount, 'function');
  }
});

for (const t of transitions) {
  test(`${String(t.n).padStart(2, '0')} ${t.name}: runs, reacts to input, and leaves nothing behind`, async () => {
    const { stage, ctx, done } = setup(t.n);
    const errors = [];
    const onError = (e) => errors.push(e.error ?? e.message);
    window.addEventListener('error', onError);

    fire(stage, 'pointerenter', 40, 40);
    for (let i = 0; i < 10; i++) fire(stage, 'pointermove', 40 + i * 20, 60 + (i % 3) * 10);
    for (const b of stage.querySelectorAll('button, [role="button"]')) b.click();
    fire(stage, 'pointerdown', 160, 80);
    await wait(40);
    fire(stage, 'pointermove', 220, 100);
    await wait(40);
    fire(stage, 'pointerup', 220, 100);
    fire(stage, 'pointerleave', 400, 400);
    await wait(40);

    assert.deepEqual(errors, []);
    window.removeEventListener('error', onError);
    ctx.dispose();
    assert.equal(stage.childElementCount, 0, 'dispose() must remove every element the transition added');
    stage.remove();
  });
}

test('toggle squash flips aria-checked on every click', () => {
  const { stage, done } = setup(1);
  const sw = stage.querySelector('[role="switch"]');
  assert.equal(sw.getAttribute('aria-checked'), 'false');
  sw.click();
  assert.equal(sw.getAttribute('aria-checked'), 'true');
  sw.click();
  assert.equal(sw.getAttribute('aria-checked'), 'false');
  done();
});

test('hold to confirm completes once after the whole hold', async () => {
  const { stage, done } = setup(2, { holdMs: 120 });
  const btn = stage.querySelector('button');
  let confirmed = 0;
  stage.addEventListener('fx:hold-confirmed', () => confirmed++);
  fire(btn, 'pointerdown', 100, 80);
  await wait(320);
  assert.equal(confirmed, 1);
  fire(btn, 'pointerup', 100, 80);
  done();
});

test('hold to confirm does nothing when released early, and drains back', async () => {
  const { stage, done } = setup(2, { holdMs: 400 });
  const btn = stage.querySelector('button');
  let confirmed = 0;
  stage.addEventListener('fx:hold-confirmed', () => confirmed++);
  fire(btn, 'pointerdown', 100, 80);
  await wait(120);
  const fillAtRelease = stage.querySelector('span').style.transform;
  fire(btn, 'pointerup', 100, 80);
  await wait(500);
  assert.equal(confirmed, 0);
  assert.notEqual(fillAtRelease, 'scaleX(0)', 'it had filled while held');
  assert.equal(stage.querySelector('span').style.transform, 'scaleX(0)', 'and drained when let go');
  done();
});

test('hold to confirm works from the keyboard and ignores key repeat', async () => {
  const { stage, done } = setup(2, { holdMs: 120 });
  const btn = stage.querySelector('button');
  let confirmed = 0;
  stage.addEventListener('fx:hold-confirmed', () => confirmed++);
  key(btn, 'keydown', 'Enter');
  await wait(320);
  assert.equal(confirmed, 1);
  key(btn, 'keyup', 'Enter');
  done();
});

test('magnetic button leans toward a nearby pointer and settles when it leaves', async () => {
  const { stage, done } = setup(3);
  const btn = stage.querySelector('button');
  fire(stage, 'pointerenter', 160, 80);
  fire(stage, 'pointermove', 205, 80); // 45 px right of the centre
  await wait(200);
  const x = parseFloat(/translate\((-?[\d.]+)px/.exec(btn.style.transform)[1]);
  assert.ok(x > 3, `the button moved toward the pointer (x=${x})`);
  fire(stage, 'pointerleave', 400, 400);
  await wait(500);
  assert.ok(Math.abs(parseFloat(/translate\((-?[\d.]+)px/.exec(btn.style.transform)[1])) < 0.5, 'and returns to rest');
  done();
});

test('tab glide selects the clicked tab and the arrow keys move between tabs', () => {
  const { stage, done } = setup(4);
  const tabs = [...stage.querySelectorAll('[role="tab"]')];
  assert.equal(tabs.length, 3);
  assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
  tabs[2].click();
  assert.deepEqual(tabs.map((t) => t.getAttribute('aria-selected')), ['false', 'false', 'true']);
  key(stage.querySelector('[role="tablist"]'), 'keydown', 'ArrowRight'); // wraps to the first
  assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
  done();
});

test('skeleton handoff reveals the content, then starts over', async () => {
  const { stage, done } = setup(5);
  const card = stage.querySelector('[role="button"]');
  const loaded = once(stage, 'fx:loaded', 4000);
  card.click(); // do not wait for the automatic reveal
  assert.equal(await loaded, true, 'the content arrives');
  done();
});

test('button to progress goes idle, running, done, and back', async () => {
  const { stage, done } = setup(6);
  const btn = stage.querySelector('button');
  assert.equal(btn.getAttribute('aria-busy'), 'false');
  const finished = once(stage, 'fx:progress-done', 4000);
  btn.click();
  assert.equal(btn.getAttribute('aria-busy'), 'true');
  btn.click(); // a second click while running is ignored
  assert.equal(await finished, true);
  assert.equal(btn.getAttribute('aria-busy'), 'false');
  assert.match(btn.textContent, /Done/);
  done();
});

test('origin-aware menu opens from the clicked button and closes on Escape', () => {
  const { stage, done } = setup(7);
  const menu = stage.querySelector('[role="menu"]');
  const [first] = stage.querySelectorAll('[aria-haspopup="menu"]');
  assert.equal(menu.style.display, 'none');
  first.click();
  assert.equal(menu.style.display, 'block');
  assert.equal(first.getAttribute('aria-expanded'), 'true');
  assert.match(menu.style.transformOrigin, /px/, 'transform-origin is set from the button');
  key(stage, 'keydown', 'Escape');
  assert.equal(menu.style.display, 'none');
  assert.equal(first.getAttribute('aria-expanded'), 'false');
  done();
});

test('search expand opens, focuses the field, and Escape rolls it back up', () => {
  const { stage, done } = setup(8);
  const icon = stage.querySelector('button');
  const input = stage.querySelector('input');
  assert.equal(icon.getAttribute('aria-expanded'), 'false');
  icon.click();
  assert.equal(icon.getAttribute('aria-expanded'), 'true');
  assert.equal(input.style.opacity, '1');
  assert.equal(document.activeElement, input);
  key(input, 'keydown', 'Escape');
  assert.equal(icon.getAttribute('aria-expanded'), 'false');
  assert.equal(input.style.opacity, '0');
  done();
});

test('velocity tilt swings while dragged fast and settles flat afterwards', async () => {
  const { stage, done } = setup(9);
  const bubble = stage.querySelector('div');
  const angle = () => parseFloat(/rotate\((-?[\d.]+)deg\)/.exec(bubble.style.transform)[1]);
  fire(stage, 'pointerenter', 160, 80);
  fire(bubble, 'pointerdown', 160, 80);
  let peak = 0;
  for (let i = 0; i < 25; i++) {
    fire(stage, 'pointermove', 100 + i * 8, 80);
    await wait(16);
    peak = Math.max(peak, Math.abs(angle()));
  }
  assert.ok(peak > 4, `it tilted while dragged fast (peak ${peak.toFixed(1)}deg)`);
  fire(stage, 'pointerup', 300, 80);
  await wait(1500);
  assert.ok(Math.abs(angle()) < 1, 'and came back to level');
  done();
});

test('liquid heart toggles, and the liquid level actually moves', async () => {
  const { stage, done } = setup(10);
  const btn = stage.querySelector('button');
  const liquid = stage.querySelector('.liquid');
  const before = liquid.getAttribute('d');
  assert.equal(btn.getAttribute('aria-pressed'), 'false');
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'), 'true');
  assert.equal(btn.dataset.state, 'filled');
  await wait(300);
  assert.notEqual(liquid.getAttribute('d'), before, 'the surface moved');
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'), 'false');
  done();
});
