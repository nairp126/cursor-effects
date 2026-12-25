import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fire, key, wait, window } from './dom.js';

const { createContext } = await import('../src/core.js');
const { patterns } = await import('../src/patterns/index.js');
const { isEmail, messageFor } = await import('../src/patterns/error-fix.js');
const { stepLine } = await import('../src/patterns/progress-steps.js');

const byN = (n) => patterns.find((t) => t.n === n);
function setup(n) {
  const stage = document.createElement('div');
  document.body.append(stage);
  const ctx = createContext(stage);
  byN(n).mount(ctx);
  return { stage, ctx, done: () => (ctx.dispose(), stage.remove()) };
}
const type = (input, value) => {
  input.value = value;
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
};

test('the registry holds patterns 2, 3, 5, 6 and 9 once each, with names and hints', () => {
  assert.deepEqual(patterns.map((t) => t.n), [2, 3, 5, 6, 9]);
  assert.equal(new Set(patterns.map((t) => t.name)).size, 5);
  for (const t of patterns) {
    assert.ok(t.name && t.hint, `pattern ${t.n} needs a name and a hint`);
    assert.equal(typeof t.mount, 'function');
  }
});

for (const t of patterns) {
  test(`${String(t.n).padStart(2, '0')} ${t.name}: runs, reacts to input, and leaves nothing behind`, async () => {
    const { stage, ctx } = setup(t.n);
    const errors = [];
    const onError = (e) => errors.push(e.error ?? e.message);
    window.addEventListener('error', onError);
    fire(stage, 'pointerenter', 40, 40);
    for (const b of stage.querySelectorAll('button, [role="button"], [role="radio"]')) b.click();
    for (const i of stage.querySelectorAll('input')) type(i, 'a@b.co');
    key(stage, 'keydown', 'Escape');
    await wait(40);
    assert.deepEqual(errors, []);
    window.removeEventListener('error', onError);
    ctx.dispose();
    assert.equal(stage.childElementCount, 0, 'dispose() must remove every element the pattern added');
    stage.remove();
  });
}

test('labels above: the left field is named only by its placeholder, the right one by a real label above it', () => {
  const { stage, done } = setup(2);
  const [left, right] = stage.querySelectorAll('input');
  assert.equal(left.placeholder, 'Email address');
  assert.equal(stage.querySelectorAll('label').length, 1);
  const label = stage.querySelector('label');
  assert.equal(label.htmlFor, right.id);
  assert.equal(label.textContent, 'Email address');
  assert.ok(label.compareDocumentPosition(right) & window.Node.DOCUMENT_POSITION_FOLLOWING, 'the label comes before the field');
  assert.ok(left.getAttribute('aria-label'), 'both fields still have a name for a screen reader');
  done();
});

test('errors explain the fix: what counts as an email, and the two messages', () => {
  assert.ok(isEmail('name@company.com'));
  assert.ok(isEmail('  a@b.co '));
  for (const bad of ['', 'name', 'name@company', '@company.com', 'a b@c.com']) assert.ok(!isEmail(bad), bad);
  assert.equal(messageFor('vague'), 'Invalid input');
  assert.match(messageFor('fix'), /Enter a valid email, like name@company\.com/);
});

test('errors explain the fix: the switch changes the message, and a good address clears it', () => {
  const { stage, done } = setup(3);
  const input = stage.querySelector('input');
  const msg = input.parentElement.querySelector('[aria-live]');
  const [vague, fix] = stage.querySelectorAll('button');
  assert.equal(input.getAttribute('aria-invalid'), 'true');
  assert.match(msg.textContent, /like name@company\.com/);
  assert.equal(input.getAttribute('aria-describedby'), msg.id);
  vague.click();
  assert.equal(msg.textContent, 'Invalid input');
  assert.equal(vague.getAttribute('aria-pressed'), 'true');
  fix.click();
  assert.match(msg.textContent, /like name@company\.com/);
  type(input, 'name@company.com');
  assert.equal(msg.textContent, '');
  assert.equal(input.getAttribute('aria-invalid'), 'false');
  done();
});

test('show progress: says which step, and Back and Next stay where they are', () => {
  assert.equal(stepLine(1), 'Step 2 of 3: Payment');
  const { stage, done } = setup(5);
  const status = stage.querySelector('[role="status"]');
  const [back, next] = stage.querySelectorAll('button');
  assert.equal(status.textContent, 'Step 1 of 3: Details');
  assert.equal(back.getAttribute('aria-disabled'), 'true');
  next.click();
  assert.equal(status.textContent, 'Step 2 of 3: Payment');
  assert.equal(back.getAttribute('aria-disabled'), 'false');
  next.click();
  assert.equal(status.textContent, 'Step 3 of 3: Review');
  assert.equal(next.textContent, 'Finish');
  assert.deepEqual([...stage.querySelectorAll('button')], [back, next], 'the same two buttons the whole way');
  let finished = 0;
  stage.addEventListener('fx:finished', () => finished++);
  next.click();
  assert.equal(finished, 1);
  assert.equal(status.textContent, 'Step 1 of 3: Details');
  back.click(); // held back on the first step
  assert.equal(status.textContent, 'Step 1 of 3: Details');
  done();
});

test('obvious selected states: border, fill and a check badge together, and the arrow keys choose', () => {
  const { stage, done } = setup(6);
  const group = stage.querySelector('[role="radiogroup"]');
  const tiles = [...group.querySelectorAll('[role="radio"]')];
  assert.equal(tiles.length, 3);
  assert.deepEqual(tiles.map((t) => t.getAttribute('aria-checked')), ['false', 'true', 'false']);
  const [basic, pro] = tiles;
  assert.notEqual(pro.style.border, basic.style.border, 'a different border');
  assert.notEqual(pro.style.background, basic.style.background, 'a different fill');
  assert.equal(pro.querySelector('span').style.opacity, '1', 'a check badge');
  assert.equal(basic.querySelector('span').style.opacity, '0');
  basic.click();
  assert.deepEqual(tiles.map((t) => t.getAttribute('aria-checked')), ['true', 'false', 'false']);
  assert.deepEqual(tiles.map((t) => t.tabIndex), [0, -1, -1], 'one tab stop for the group');
  key(basic, 'keydown', 'ArrowRight');
  assert.equal(tiles[1].getAttribute('aria-checked'), 'true');
  key(tiles[1], 'keydown', 'ArrowLeft');
  key(tiles[0], 'keydown', 'ArrowLeft'); // wraps round
  assert.equal(tiles[2].getAttribute('aria-checked'), 'true');
  done();
});

test('explain disabled buttons: held back with a reason, which goes when it no longer applies', async () => {
  const { stage, done } = setup(9);
  const box = stage.querySelector('input[type="checkbox"]');
  const btn = [...stage.querySelectorAll('button')].find((b) => b.textContent === 'Continue');
  const why = document.getElementById(btn.getAttribute('aria-describedby'));
  let continued = 0;
  stage.addEventListener('fx:continued', () => continued++);
  assert.equal(btn.getAttribute('aria-disabled'), 'true');
  assert.match(why.textContent, /Tick the box/);
  btn.click();
  assert.equal(continued, 0);
  assert.equal(document.activeElement, box, 'pressing it takes you to the box that unlocks it');
  box.checked = true;
  box.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(btn.getAttribute('aria-disabled'), 'false');
  assert.equal(why.textContent, '');
  btn.click();
  assert.equal(continued, 1);
  await wait(1300);
  assert.equal(btn.getAttribute('aria-disabled'), 'true');
  assert.equal(btn.textContent, 'Continue');
  done();
});
