/* A small, clean cheer for every right answer: a ring of little gold stars opens around the thing the child just did, with a happy sound.
   It stays outside the thing, so it never covers the child's work, and it never holds the lesson up or gets in the way of a finger. */
import { node } from './stage.js';
import { applaud } from './audio.js';

const STAR = '<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1.500-9 8.200 2.600 12L20 29.600 9.400 35.700 12 23.700 3 15.500 15 14z" fill="#ffcf33" stroke="#fff6d0" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const SOUNDS = ['yay', 'clap', 'hooray']; let turn = 0, last = 0;

function ring(root, el, n) {
  const b = root.getBoundingClientRect(), box = node('div', 'cheer'); box.setAttribute('aria-hidden', 'true');
  const r = el?.isConnected ? el.getBoundingClientRect() : { left: b.left + b.width * .3, top: b.top + b.height * .3, width: b.width * .4, height: b.height * .4 };
  box.style.cssText = `left:${r.left - b.left + r.width / 2}px;top:${r.top - b.top + r.height / 2}px`;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 - 1.571, e = node('i', '', STAR), x = Math.cos(a) * r.width * .62, y = Math.sin(a) * r.height * .62;
    e.style.cssText = `--x:${x}px;--y:${y}px;animation-delay:${i * .025}s`; box.append(e);
  }
  root.append(box); setTimeout(() => box.remove(), 1500);
}
/** the big one. el: what to cheer for; without it the ring opens in the middle of the board */
export function cheer(root, el) {
  if (performance.now() - last < 1000) return; last = performance.now();
  root.querySelectorAll('.cheer').forEach(e => e.remove());
  applaud(SOUNDS[turn++ % SOUNDS.length]); ring(root, el, 12);
}
/** a small one beside a thing: one of several right moves */
export function clap(root, el) {
  if (!el || performance.now() - last < 450) return; last = performance.now() - 600;      /* a big cheer may still follow soon */
  applaud('small'); ring(root, el, 7);
}
