import { ACCENT, INK, MUTED, WASH } from '../core.js';
import { FONT, live, ms, row } from '../transitions/ui.js';

const PLANS = [
  ['Basic', '₹0'],
  ['Pro', '₹900'],
  ['Team', '₹3,000'],
];

/**
 * "Make selected states obvious: a check mark plus a border, not just colour." The chosen tile gets all three: a
 * heavier border, a tinted fill and a check badge, so it still reads for someone who cannot tell the colours apart.
 * A real radio group: Tab to it, then the arrow keys choose.
 */
export const selectedState = {
  n: 6,
  name: 'Obvious Selected States',
  hint: 'pick a plan',
  mount(ctx) {
    const r = row(ctx, { gap: '8px' });
    const group = ctx.el('div', { position: 'static', display: 'flex', gap: '8px' }, r);
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Plan');
    group.style.pointerEvents = 'auto';
    const tiles = PLANS.map(([name, price]) => {
      const t = live(
        ctx,
        'button',
        { position: 'relative', width: '86px', height: '84px', borderRadius: '10px', background: '#fff', color: INK, cursor: 'pointer', padding: '0', font: `600 13px/1.3 ${FONT}`, transition: `background ${ms(160)}ms, border-color ${ms(160)}ms` },
        group,
      );
      t.type = 'button';
      t.setAttribute('role', 'radio');
      t.setAttribute('aria-label', `${name}, ${price}`);
      ctx.el('div', { position: 'static', pointerEvents: 'none' }, t, name);
      ctx.el('div', { position: 'static', pointerEvents: 'none', color: MUTED, fontWeight: '500', marginTop: '4px' }, t, price);
      const badge = ctx.el('span', { right: '6px', top: '6px', width: '18px', height: '18px', borderRadius: '50%', background: ACCENT, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: `opacity ${ms(160)}ms, transform ${ms(160)}ms` }, t);
      badge.innerHTML = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
      badge.setAttribute('aria-hidden', 'true');
      return { t, badge };
    });

    let chosen = 1;
    const choose = (k, focus = false) => {
      chosen = k;
      tiles.forEach(({ t, badge }, j) => {
        const on = j === k;
        t.setAttribute('aria-checked', String(on));
        t.tabIndex = on ? 0 : -1;
        t.style.border = on ? `2.5px solid ${ACCENT}` : `1.5px solid ${MUTED}`;
        t.style.background = on ? WASH : '#fff';
        badge.style.opacity = on ? '1' : '0';
        badge.style.transform = on ? 'scale(1)' : 'scale(0.4)';
      });
      if (focus) tiles[k].t.focus();
    };
    tiles.forEach(({ t }, k) => {
      ctx.on(t, 'click', () => choose(k));
      ctx.on(t, 'keydown', (e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        choose((chosen + d + tiles.length) % tiles.length, true);
      });
    });
    choose(chosen);
  },
};
