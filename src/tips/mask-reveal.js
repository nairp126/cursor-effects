import { ACCENT, INK, MUTED } from '../core.js';
import { FONT, animate, buttonCss, easeOut, live } from '../transitions/ui.js';

const DURATION = 650;
const STAGGER = 120; // delay between one piece and the next
const WIPED = 'inset(0 100% 0 0)';
const SHOWN = 'inset(0 0 0 0)';

/**
 * "Fades are fine, but a wipe makes it a real entrance." Each piece is uncovered by a mask that slides across it
 * (`clip-path`), one after the other, instead of simply fading in. Replay runs it again. With reduced motion
 * everything is simply there.
 */
export const maskReveal = {
  n: 5,
  name: 'Reveal with Masks',
  hint: 'click replay',
  mount(ctx) {
    const col = ctx.el('div', { left: '50%', top: '50%', width: '78%', transform: 'translate(-50%, -50%)' });
    const image = ctx.el('div', { position: 'static', height: '56px', borderRadius: '10px', background: ACCENT, marginBottom: '10px' }, col);
    const title = ctx.el('div', { position: 'static', font: `700 17px/1.2 ${FONT}`, color: INK, marginBottom: '4px' }, col, 'Erasure verified');
    const line = ctx.el('div', { position: 'static', font: `500 12px/1.4 ${FONT}`, color: MUTED, marginBottom: '12px' }, col, 'Every sampled sector read back clean.');
    const replay = live(ctx, 'button', buttonCss({ height: '30px', padding: '0 14px', font: `600 12px/1 ${FONT}` }), col, 'Replay');
    replay.type = 'button';

    const play = () => {
      [image, title, line].forEach((el, i) => {
        animate(el, [{ clipPath: WIPED }, { clipPath: SHOWN }], { duration: DURATION, delay: i * STAGGER, easing: easeOut, fill: 'backwards' });
      });
    };
    ctx.on(replay, 'click', play);
    play();
  },
};
