// Shared jsdom setup for the tests. Import this before anything from ../src/.
// jsdom has no layout, so every element gets a fixed size, and the Web Animations API is stubbed.
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
export const { window } = dom;
for (const k of ['document', 'CustomEvent', 'MouseEvent', 'KeyboardEvent']) globalThis[k] = window[k];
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

export const fire = (el, type, x, y) =>
  el.dispatchEvent(new window.MouseEvent(type, { clientX: x, clientY: y, bubbles: type !== 'pointerenter' && type !== 'pointerleave' }));
export const key = (el, type, k) => el.dispatchEvent(new window.KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
