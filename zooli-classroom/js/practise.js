/* Writing without a line to follow: an empty board, a piece of chalk and the child's own finger.
   The drawing may be big, small or a little crooked. It only has to look like the letter. */
import { onBoard } from './stage.js';
import { sfx } from './audio.js';
import { write } from './board.js';

const NS = 'http://www.w3.org/2000/svg';
const known = {};                                    /* measuring a path is slow, so each pattern is measured once */
const dots = d => known[d] ||= d.flatMap(q => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', q); const n = p.getTotalLength(), k = Math.max(2, Math.round(n / 3)); return Array.from({ length: k + 1 }, (_, i) => { const a = p.getPointAtLength(n * i / k); return [a.x, a.y]; }); });
const frame = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]), l = Math.min(...x), t = Math.min(...y); return [l, t, Math.max(...x) - l, Math.max(...y) - t]; };

/** How far is a drawing from a pattern? 0 is the same; a clear, crooked child's letter is about .04.
    The drawing is first moved and stretched onto the pattern. A stroke that is missing altogether counts as far away. */
export function away(ink, d) {
  const t = dots(d), [tx, ty, tw, th] = frame(t), [ix, iy, iw, ih] = frame(ink), S = Math.max(tw, th);
  const k = S / Math.max(iw, ih, 1), fit = (a, b) => Math.min(k * 1.5, Math.max(k * .67, a / Math.max(b, 1))), sx = fit(tw, iw), sy = fit(th, ih);
  const every = Math.max(1, ink.length / 160 | 0), q = ink.filter((_, i) => i % every === 0).map(([x, y]) => [(x - ix - iw / 2) * sx + tx + tw / 2, (y - iy - ih / 2) * sy + ty + th / 2]);
  const near = ([x, y], b) => { let m = 1e9; for (const [u, v] of b) m = Math.min(m, (x - u) ** 2 + (y - v) ** 2); return Math.sqrt(m) / S; };
  const mean = (a, b) => a.reduce((m, p) => m + near(p, b), 0) / a.length;
  if (d.some(one => { const u = dots([one]); return u.filter(p => near(p, q) < .1).length < u.length * .7; })) return 1;
  return (mean(t, q) + mean(q, t)) / 2;
}
/* how much of the drawing lies in one part of itself: [left, top, right, bottom], each 0…1 */
const share = (ink, [l, t, r, b]) => { const [x, y, w, h] = frame(ink); return ink.filter(([u, v]) => u >= x + w * l && u <= x + w * r && v >= y + h * t && v <= y + h * b).length / ink.length; };
/** Is this drawing the pattern `d`? It has to be close, and not clearly closer to one of the `others`. */
export function looksLike(ink, d, others = [], close = .075, empty = []) {
  if (empty.some(z => share(ink, z) > .03)) return false;
  const a = away(ink, d);
  return a < close && others.every(o => a <= away(ink, o) * 1.08);
}

/** o: d [svg paths], box (as for write), also [other ways to write it], not [patterns it could be mixed up with], empty [parts of the drawing that must have no chalk: this tells a 5 from a 3],
    close (how strict), at, size, colour, ms.
    Resolves with the drawing when it looks right. After a miss the chalk shows once more how to do it. */
export function practise(s, o) {
  return new Promise(done => {
    const size = o.size || 66, host = s.put('<canvas></canvas>', { at: o.at || [50, 57, 50, 51], w: size, h: size, cls: 'slate', from: 'fade' }), cv = host.querySelector('canvas'), g = cv.getContext('2d'), N = cv.width = cv.height = 700;
    host.removeAttribute('aria-hidden'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Write here');
    const col = onBoard(o.colour || '#fffdf2'); let ink = [], last = null, idle = 0, miss = 0, busy = false;
    const clean = () => { g.clearRect(0, 0, N, N); ink = []; };
    const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
    const line = q => {
      const p = last || q; g.strokeStyle = col; g.lineWidth = N * .075; g.lineCap = 'round'; g.beginPath(); g.moveTo(...p); g.lineTo(q[0] + .1, q[1]); g.stroke();
      const n = Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1]) / 12 | 0);
      g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n * 7; i++) { g.globalAlpha = .3 + Math.random() * .5; g.fillRect(p[0] + (q[0] - p[0]) * Math.random() + (Math.random() - .5) * N * .07, p[1] + (q[1] - p[1]) * Math.random() + (Math.random() - .5) * N * .07, 5, 3); } g.restore();
      for (let i = 1; i <= n; i++) ink.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]);
      last = q; if (Math.random() < .3) sfx.scratch();
    };
    const good = () => { const [, , w, h] = frame(ink); return ink.length > 8 && Math.max(w, h) > N * .22 && [o.d, ...(o.also || [])].some(d => looksLike(ink, d, o.not, o.close, o.empty)); };
    const check = async () => {
      if (busy || !s.alive || !ink.length) return;
      if (good()) { busy = true; clearTimeout(idle); s.help(null); cv.onpointerdown = cv.onpointermove = null; await comeAlive(); return done(host); }
      clearTimeout(idle); idle = setTimeout(again, 3200);          /* a letter may need more strokes, so wait before helping */
    };
    /* what the child wrote fills with a rainbow and hops */
    const comeAlive = async () => {
      sfx.magic(); s.act(host, 'jump', 700);
      for (let i = 0; i <= 14; i++) { const w = g.createLinearGradient(-N + i / 14 * N, 0, i / 14 * N * 2, N * .4); ['#ff8d7f', '#ffb964', '#ffe46b', '#a8ee8a', '#8fd2ff', '#d6b1ff'].forEach((c, k) => w.addColorStop(k / 5, c)); g.globalCompositeOperation = 'source-atop'; g.fillStyle = w; g.fillRect(0, 0, N, N); await s.wait(45); }
      g.globalCompositeOperation = 'source-over';
    };
    const again = async () => {
      if (busy || !s.alive || last) return; busy = true; miss++; s.tries++; sfx.soft();
      cv.animate([{ opacity: 1 }, { opacity: 0 }], 350); await s.wait(330); clean();
      await s.say(s.lesson.lines.watch ? 'watch' : 'K_try'); await show();
      busy = false;
      if (miss > 2) { ghost?.remove(); ghost = await write(s, { ...demo, ms: 300 }); ghost.classList.add('pale'); }   /* still hard: leave a faint one to write over */
    };
    const demo = { d: o.d, box: [-8, -8, 116, 116], at: o.at || [50, 57, 50, 51], w: size * .9, line: 9, colour: '#fffdf2', ms: o.ms || 700 }; let ghost = null;
    const show = async () => { const e = await write(s, demo); await s.wait(500); s.leave(e); await s.wait(300); };
    cv.onpointerdown = e => { if (busy) return; try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ } clearTimeout(idle); last = null; line(point(e)); };
    cv.onpointermove = e => { if (last && !busy) line(point(e)); };
    cv.onpointerup = cv.onpointercancel = () => { if (!last) return; last = null; s.lastTouch = performance.now(); check(); };
    host.pattern = { d: o.d, k: N };                              /* the test player writes this */
    s.help(() => !busy && !ink.length && host);
  });
}
