/* A cheer for every right answer: clapping hands, balloons, fireworks, a rainbow, dancing stars. They take turns, so the next one is always a surprise.
   A cheer never holds the lesson up and never gets in the way of a finger. */
import { node } from './stage.js';
import { applaud } from './audio.js';
import { burst, confetti, calm } from './fx.js';

const pic = n => `<img src="assets/img/${n}.webp" alt="" draggable="false">`;
const KINDS = {
  hands: ['clap', box => { for (const side of ['l', 'r']) box.append(node('i', 'clapper ' + side, pic('clap'))); }],
  balloons: ['yay', box => ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange'].forEach((c, i) => { const b = node('i', 'balloon', `<svg viewBox="0 0 60 100"><path d="M30 66Q22 80 30 98" stroke="#fff" stroke-width="2" fill="none"/><path d="M30 3C48 3 57 17 57 32C57 48 42 62 30 62C18 62 3 48 3 32C3 17 12 3 30 3zM25 68L30 60L35 68z" fill="${{ red: '#ff6b57', blue: '#3fa7f5', yellow: '#ffc93f', green: '#5cc04a', pink: '#f78bb8', purple: '#a873e8', orange: '#ff9f43' }[c]}" stroke="#0002" stroke-width="2"/><ellipse cx="20" cy="20" rx="6" ry="10" fill="#fff" opacity=".6" transform="rotate(20 20 20)"/></svg>`); b.style.cssText = `left:${6 + i * 13.500}%;animation-delay:${[0, .25, .1, .35, .05, .3, .15][i]}s`; box.append(b); })],
  fireworks: ['hooray', box => { const r = box.getBoundingClientRect(); [[.2, .3], [.8, .26], [.5, .2], [.3, .55], [.72, .5]].forEach(([x, y], i) => setTimeout(() => box.isConnected && burst(r.left + r.width * x, r.top + r.height * y, { n: 40, power: 1.35, colours: [['#ffe46b', '#fff'], ['#ff8d7f', '#ffa6d0'], ['#8fd2ff', '#fff'], ['#a8ee8a', '#ffe46b'], ['#d6b1ff', '#fff']][i] }), i * 170)); }],
  rainbow: ['clap', box => { box.append(node('i', 'bow', `<svg viewBox="0 0 200 104">${['#ff6b57', '#ff9f43', '#ffd93f', '#5cc04a', '#3fa7f5', '#a873e8'].map((c, i) => `<path pathLength="1" d="M${8 + i * 8} 102A${92 - i * 8} ${92 - i * 8} 0 0 1 ${192 - i * 8} 102" stroke="${c}" stroke-width="8.500" fill="none"/>`).join('')}</svg>`)); for (const side of ['l', 'r']) box.append(node('i', 'clapper ' + side, pic('clap'))); }],
  stars: ['yay', box => { confetti(50); [0, 1, 2, 3, 4].forEach(i => { const e = node('i', 'dancer', pic('star')); e.style.cssText = `left:${10 + i * 20}%;animation-delay:${i * .09}s`; box.append(e); }); }]
};
const ORDER = Object.keys(KINDS); let turn = Math.random() * ORDER.length | 0, last = 0;

/** the big one, over the whole board. root: where to show it */
export function cheer(root) {
  if (performance.now() - last < 1000) return; last = performance.now();
  root.querySelectorAll('.cheer').forEach(e => e.remove());
  const [sound, show] = KINDS[ORDER[turn++ % ORDER.length]], box = node('div', 'cheer'); box.setAttribute('aria-hidden', 'true'); root.append(box); applaud(sound); 
  if (calm) box.append(node('i', 'clapper r', pic('clap'))); else show(box);
  setTimeout(() => box.remove(), 2300);
}
/** a small one beside a thing: one of several right moves */
export function clap(root, el) {
  if (!el || performance.now() - last < 450) return; last = performance.now() - 600;      /* a big cheer may still follow soon */
  const r = el.getBoundingClientRect(), b = root.getBoundingClientRect(), e = node('i', 'clapper little', pic('clap')); e.setAttribute('aria-hidden', 'true');
  e.style.left = Math.min(b.width * .93, r.right - b.left) + 'px'; e.style.top = Math.max(b.height * .1, r.top - b.top) + 'px'; root.append(e); applaud('small'); setTimeout(() => e.remove(), 1000);
}
