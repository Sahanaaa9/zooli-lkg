/* Writing without a line to follow: an empty board, a piece of chalk and the child's own finger.
   The drawing may be big, small or a little crooked. It only has to look like the letter. */
import { onBoard } from './stage.js';
import { sfx } from './audio.js';
import { write } from './board.js';

const NS = 'http://www.w3.org/2000/svg';
/* Drawings are compared as points that also know which way the line runs there: [x, y, cos 2a, sin 2a]. */
const TURN = .13;                                    /* how much a line running the wrong way counts, against one in the wrong place */
const known = {};                                    /* measuring a path is slow, so each pattern is measured once */
const heading = (a, b) => { const t = 2 * Math.atan2(b[1] - a[1], b[0] - a[0]); return [Math.cos(t), Math.sin(t)]; };
const dots = d => known[d] ||= d.flatMap(q => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', q); const n = p.getTotalLength(), k = Math.max(2, Math.round(n / 3)), at = i => { const a = p.getPointAtLength(n * i / k); return [a.x, a.y]; }; return Array.from({ length: k + 1 }, (_, i) => [...at(i), ...heading(at(Math.max(0, i - 1)), at(Math.min(k, i + 1)))]); });
const frame = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]), l = Math.min(...x), t = Math.min(...y); return [l, t, Math.max(...x) - l, Math.max(...y) - t]; };
/* a drawing (a list of strokes) as about 120 even points; the small shakes of the hand are smoothed away */
export function even(strokes) {
  const size = Math.max(...frame(strokes.flat()).slice(2), 1), step = size / 45, out = [];
  for (const st of strokes) {
    const p = [st[0]]; let need = step;
    for (let i = 1; i < st.length; i++) { let a = st[i - 1], d = Math.hypot(st[i][0] - a[0], st[i][1] - a[1]); while (d >= need) { a = [a[0] + (st[i][0] - a[0]) * need / d, a[1] + (st[i][1] - a[1]) * need / d]; p.push(a); d = Math.hypot(st[i][0] - a[0], st[i][1] - a[1]); need = step; } need -= d; }
    if (p.length < 3 && strokes.length > 1) continue;                        /* a stray dot */
    const mid = p.map((_, i) => { const w = p.slice(Math.max(0, i - 1), i + 2); return [0, 1].map(k => w.reduce((m, q) => m + q[k], 0) / w.length); });
    mid.forEach((q, i) => out.push([...q, ...heading(mid[Math.max(0, i - 2)], mid[Math.min(mid.length - 1, i + 2)])]));
  }
  return out;
}
/** How far is a drawing from a pattern? 0 is the same; a child's crooked letter is about .06, another letter .12 or more.
    The drawing is first moved, straightened a little and stretched onto the pattern. */
export function away(ink, d, missing) {
  const t = dots(d), [tx, ty, tw, th] = frame(t), S = Math.max(tw, th); let best = 9;
  for (const lean of [-.22, 0, .22]) {
    const p = ink.map(([x, y, c, s]) => [x + lean * y, y, c, s]), [ix, iy, iw, ih] = frame(p), k = S / Math.max(iw, ih, 1), fit = (a, b) => Math.min(k * 1.7, Math.max(k * .6, a / Math.max(b, 1))), sx = fit(tw, iw), sy = fit(th, ih);
    const q = p.map(([x, y, c, s]) => [(x - ix - iw / 2) * sx + tx + tw / 2, (y - iy - ih / 2) * sy + ty + th / 2, c, s]);
    const near = (a, b) => { let m = 9; for (const e of b) { const r = Math.hypot(a[0] - e[0], a[1] - e[1]) / S + TURN * (1 - a[2] * e[2] - a[3] * e[3]) / 2; if (r < m) m = r; } return m; };
    const mean = (a, b) => a.reduce((m, e) => m + near(e, b), 0) / a.length;
    if (d.some(one => { const u = dots([one]); return u.filter(e => near(e, q) < .16).length < u.length * missing; })) continue;   /* a whole stroke is not there */
    best = Math.min(best, (mean(t, q) + mean(q, t)) / 2 + Math.abs(lean) * .03);
  }
  return best;
}
/** Is this drawing (a list of strokes) one of the `ways`? Crooked, wobbly or leaning is fine. It is only turned down when it looks like
    nothing on the list, or when it is clearly nearer to one of the `others`.
    kind: 0 while the child may still be writing, 1 once the hand rests, and one more after each miss, up to 3 */
const KIND = [[.09, 1, .7], [.12, 1.08, .6], [.135, 1.1, .5], [.155, 1.15, .4]];
export function looksLike(strokes, ways, others = [], kind = 0, easy = false) {
  if (easy && kind) kind = 3;
  const ink = even(strokes), [close, slack, whole] = KIND[Math.min(3, kind)]; if (ink.length < 8) return false;
  const a = Math.min(...ways.map(d => away(ink, d, whole)));
  return a < close && others.every(o => a <= away(ink, o, .7) * slack);
}

/** o: d [svg paths], box (as for write), also [other ways to write it], not [patterns it could be mixed up with], at, size, colour, ms, quest (a question mark pops up first), easy (be kind from the first try).
    Resolves with the drawing when it looks right. After a miss the chalk shows once more how to do it. */
export function practise(s, o) {
  return new Promise(done => {
    const size = o.size || 66, host = s.put('<canvas></canvas>', { at: o.at || [50, 57, 50, 51], w: size, h: size, cls: 'slate', from: 'fade' }), cv = host.querySelector('canvas'), g = cv.getContext('2d'), N = cv.width = cv.height = 700;
    host.removeAttribute('aria-hidden'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Write here');
    const col = onBoard(o.colour || '#fffdf2'); let ink = [], strokes = [], last = null, idle = 0, miss = 0, busy = false;
    const clean = () => { g.clearRect(0, 0, N, N); ink = []; strokes = []; };
    const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
    const line = q => {
      const p = last || q; g.strokeStyle = col; g.lineWidth = N * .075; g.lineCap = 'round'; g.beginPath(); g.moveTo(...p); g.lineTo(q[0] + .1, q[1]); g.stroke();
      const n = Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1]) / 12 | 0);
      g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n * 7; i++) { g.globalAlpha = .3 + Math.random() * .5; g.fillRect(p[0] + (q[0] - p[0]) * Math.random() + (Math.random() - .5) * N * .07, p[1] + (q[1] - p[1]) * Math.random() + (Math.random() - .5) * N * .07, 5, 3); } g.restore();
      for (let i = 1; i <= n; i++) ink.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]);
      if (last) strokes.at(-1).push(q); else strokes.push([q]);
      last = q; if (Math.random() < .3) sfx.scratch();
    };
    const good = kind => { const [, , w, h] = frame(ink); return ink.length > 8 && Math.max(w, h) > N * .22 && looksLike(strokes, [o.d, ...(o.also || [])], o.not, kind, o.easy) || (kind > 2 && ink.length > 40 && Math.max(w, h) > N * .3); };      /* after two misses, any honest try is good */
    const won = async () => { busy = true; clearTimeout(idle); s.help(null); cv.onpointerdown = cv.onpointermove = null; s.el.removeEventListener('pointerdown', near); await comeAlive(); done(host); };
    const check = () => {
      if (busy || !s.alive || !ink.length) return;
      if (good(0)) return won();
      clearTimeout(idle); idle = setTimeout(() => { if (busy || !s.alive || last) return; if (good(1 + miss)) won(); else idle = setTimeout(again, 2800); }, 1600);   /* a letter may need more strokes, so wait; then look again, more kindly */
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
    /* a finger often starts a little outside the box */
    const near = e => { if (e.target === cv || e.target.closest('button') || !cv.onpointerdown) return; const [x, y] = point(e), m = N * .22; if (x > -m && y > -m && x < N + m && y < N + m) cv.onpointerdown(e); }; s.el.addEventListener('pointerdown', near);
    cv.onpointermove = e => { if (last && !busy) line(point(e)); };
    cv.onpointerup = cv.onpointercancel = () => { if (!last) return; last = null; s.lastTouch = performance.now(); check(); };
    /* a question mark pops up in the empty box and vanishes: what comes here? */
    if (o.quest) { const q = s.put('<b class="glyph">?</b>', { at: o.at, w: size * .7, z: 6, from: 'none', cls: 'quest' }); q.style.pointerEvents = 'none'; setTimeout(() => s.alive && q.isConnected && sfx.pop(), 700); setTimeout(() => { if (s.alive && q.isConnected) { sfx.twinkle(5); s.sparkle(q, { n: 14, colours: ['#ffe46b', '#fff'] }); } q.remove(); }, 3000); cv.addEventListener('pointerdown', () => q.remove(), { once: true }); }
    host.pattern = { d: o.d, k: N };                              /* the test player writes this */
    s.help(() => !busy && !ink.length && host);
  });
}
