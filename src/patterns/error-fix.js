import { ACCENT, INK, MUTED, uniqueId } from '../core.js';
import { FONT, buttonCss, live, row } from '../transitions/ui.js';

const GOOD = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MESSAGES = {
  vague: 'Invalid input',
  fix: 'Enter a valid email, like name@company.com',
};

/** True for an address that has something, an @, a domain and a dot after it. Exported for the tests. */
export const isEmail = (v) => GOOD.test(String(v).trim());
/** The message for a bad value in the chosen style. */
export const messageFor = (mode) => MESSAGES[mode] ?? MESSAGES.fix;

/**
 * "Make errors explain the fix: 'Enter a valid email' beats 'Invalid input'." The field starts with a value that is
 * not an address. The switch flips the message between a vague one and one that says what to type; edit the field to
 * see it clear once the address is right.
 */
export const errorFix = {
  n: 3,
  name: 'Errors Explain the Fix',
  hint: 'switch the message',
  mount(ctx) {
    const r = row(ctx, { flexDirection: 'column', gap: '8px' });
    const col = ctx.el('div', { position: 'static', width: '80%', display: 'flex', flexDirection: 'column', gap: '6px' }, r);
    const id = uniqueId('email');
    const label = live(ctx, 'label', { position: 'static', font: `600 12px/1 ${FONT}`, color: INK }, col, 'Email');
    label.htmlFor = id;
    const input = live(
      ctx,
      'input',
      { position: 'static', width: '100%', height: '36px', boxSizing: 'border-box', borderRadius: '8px', padding: '0 10px', background: '#fff', color: INK, font: `500 13px/1 ${FONT}` },
      col,
    );
    input.id = id;
    input.value = 'name@company';
    const msg = ctx.el('div', { position: 'static', minHeight: '15px', font: `500 12px/1.25 ${FONT}`, color: ACCENT }, col);
    msg.id = `${id}-msg`;
    msg.setAttribute('aria-live', 'polite');
    input.setAttribute('aria-describedby', msg.id);

    const seg = ctx.el('div', { position: 'static', display: 'flex', gap: '6px', marginTop: '4px' }, col);
    seg.style.pointerEvents = 'auto';
    let mode = 'fix';
    const buttons = {};
    for (const [key, text] of [['vague', 'Vague'], ['fix', 'Explains the fix']]) {
      const b = live(ctx, 'button', buttonCss({ height: '26px', padding: '0 10px', font: `600 11px/1 ${FONT}` }), seg, text);
      b.type = 'button';
      buttons[key] = b;
      ctx.on(b, 'click', () => ((mode = key), show()));
    }
    const show = () => {
      const ok = isEmail(input.value);
      input.setAttribute('aria-invalid', String(!ok));
      input.style.border = `1.5px solid ${ok ? INK : ACCENT}`;
      msg.textContent = ok ? '' : messageFor(mode);
      for (const [key, b] of Object.entries(buttons)) {
        b.setAttribute('aria-pressed', String(key === mode));
        b.style.background = key === mode ? INK : '#fff';
        b.style.color = key === mode ? '#fff' : MUTED;
        b.style.border = `1px solid ${key === mode ? INK : MUTED}`;
      }
    };
    ctx.on(input, 'input', show);
    show();
  },
};
