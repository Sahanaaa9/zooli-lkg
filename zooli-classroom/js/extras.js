/* What the seven later lessons share: a demonstration by the hand, filling empty places with the right piece,
   and pictures that can be cut into pieces. */
import { sfx } from './audio.js';
import { draggable, load } from './moves.js';
import { calm } from './fx.js';

export const img = n => `<img src="assets/img/${n}.webp" alt="" draggable="false">`;
/** n places in a row. y and w for a wide screen, py and pw for a tall one (positions in percent) */
export const row = (n, { x = 50, gap = 20, y = 50, px = 50, pgap = gap, py = y } = {}) => Array.from({ length: n }, (_, i) => [x + (i - (n - 1) / 2) * gap, y, px + (i - (n - 1) / 2) * pgap, py]);
/** n places in rows: `wide` in each row on a wide screen, `tall` in each row on a tall one */
export function grid(n, { wide, tall, x = 50, gap = 20, y = 50, dy = 26, px = 50, pgap = 30, py = 50, pdy = 18 }) {
  const cell = (i, per, cx, g, cy, d) => { const rows = Math.ceil(n / per), r = i / per | 0, inRow = r === rows - 1 ? n - r * per : per; return [cx + (i % per - (inRow - 1) / 2) * g, cy + (r - (rows - 1) / 2) * d]; };
  return Array.from({ length: n }, (_, i) => [...cell(i, wide, x, gap, y, dy), ...cell(i, tall, px, pgap, py, pdy)]);
}

/** The hand shows how: it taps a thing, or carries it to a place. */
export async function demo(s, a, b) {
  s.showHand(a, b); if (!b) { await s.wait(900); return s.act(a, 'grow'); }
  await s.wait(calm ? 300 : 420); sfx.tap(); a.style.zIndex = 30; await s.glideTo(a, b, 1150); s.hideHand();
}

/** Empty places and pieces, some of which fit nowhere. pieces: [{ el, key }], holes: [{ el, key }].
    onFill(piece, hole) may play something; onWrong(piece, hole) may explain. Ends when every hole is filled. */
export function fill(s, pieces, holes, { onFill, onWrong, onDrop } = {}) {
  return new Promise(done => {
    let left = holes.length, busy = Promise.resolve(); const miss = new Map();
    const open = () => holes.filter(h => !h.full);
    s.help(() => { const h = open()[0], p = h && pieces.find(q => q.key === h.key && !q.el.dataset.done); return p && [p.el, h.el]; });
    for (const p of pieces) draggable(s, p.el, () => open().map(h => h.el), at => {
      const h = holes.find(q => q.el === at);
      if (p.key !== h.key) {
        s.wrong(h.el); miss.set(h, (miss.get(h) || 0) + 1);
        if (miss.get(h) > 1) { const g = pieces.find(q => q.key === h.key && !q.el.dataset.done); g?.el.classList.add('glow'); setTimeout(() => g?.el.classList.remove('glow'), 2600); }
        onWrong ? onWrong(p, h) : s.say('again'); return false;
      }
      h.full = true; h.el.dataset.full = 1; sfx.good(); s.sparkle(h.el, { n: 18 }); if (left > 1) s.clap(h.el); else s.cheer(h.el); p.el.style.zIndex = 5; const land = s.glideTo(p.el, h.el, 240); onDrop?.(p, h);
      const last = !--left; if (last) s.help(null);
      busy = Promise.all([busy, land]).then(() => onFill && onFill(p, h, last)); if (last) busy.then(done);
      return true;
    });
    for (const h of holes) h.el.addEventListener('click', () => { const p = pieces.find(q => q.el.classList.contains('picked')); if (p) { /* tapped piece, then tapped place */ p.el.dispatchEvent(new CustomEvent('dropon', { detail: h.el })); } });
  });
}

/* ── pictures cut into pieces ── */
const N = 480;
const blank = (w = N, h = N) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const area = (g, r) => { g.beginPath(); if (r.round) { const [x, y, a, b] = r.round.map(v => v * N / 100); g.ellipse(x, y, a, b, 0, 0, 7); } else for (const [x, y] of r) g.lineTo(x * N / 100, y * N / 100); g.closePath(); };
const whole = async (name, back) => {
  const p = await load(`assets/img/${name}.webp`), c = blank(), g = c.getContext('2d'), z = N * (back ? .84 : 1) / Math.max(p.width, p.height), w = p.width * z, h = p.height * z;
  if (back) { g.fillStyle = back; g.beginPath(); g.roundRect ? g.roundRect(0, 0, N, N, 34) : g.rect(0, 0, N, N); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(N / 2, N * .9, N * .42, N * .07, 0, 0, 7); g.fill(); }
  g.drawImage(p, (N - w) / 2, (N - h) / 2, w, h); return c;
};
/** Cuts pieces out of a picture. areas: lists of corners in percent, or { round: [x, y, rx, ry] }.
    Gives { base, parts: [{ cv, box: [x, y, w, h] in percent }] }; the base keeps a pale shadow where each piece belongs. */
export async function cut(name, areas, back) {
  const full = await whole(name, back), base = blank(), g = base.getContext('2d'); g.drawImage(full, 0, 0);
  const parts = areas.map(r => {
    const c = blank(), q = c.getContext('2d', { willReadFrequently: true }); area(q, r); q.save(); q.clip(); q.drawImage(full, 0, 0); q.restore();
    g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 3; area(g, r); g.fill(); g.stroke(); g.restore();
    const shade = blank(), k = shade.getContext('2d'); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fffdf2'; k.fillRect(0, 0, N, N); g.globalAlpha = .34; g.drawImage(shade, 0, 0); g.globalAlpha = 1;
    const d = q.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (d[(y * N + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(N, x1 + 4); y1 = Math.min(N, y1 + 4); const cv = blank(x1 - x0, y1 - y0); cv.getContext('2d').drawImage(c, -x0, -y0);
    return { cv, box: [x0, y0, x1 - x0, y1 - y0].map(v => v * 100 / N) };
  });
  return { base, parts, full };
}
/** a canvas as a thing on the stage */
export function canvasThing(s, cv, o) { const e = s.put('<i></i>', o); cv.className = 'cutout'; e.querySelector('.in').replaceChildren(cv); return e; }
/** the place of a piece over a picture that stands at `at` and is `size` stage units wide */
export function spotOn(s, pic, box) {
  const [x, y, w, h] = box, size = parseFloat(pic.style.getPropertyValue('--w')), e = s.put('<i></i>', { at: s.where(pic, (x + w / 2) / 100 - .5, (y + h / 2) / 100 - .5), w: size * w / 100, h: size * h / 100, from: 'none', button: true, label: 'Empty place', cls: 'hole', z: 3 });
  return e;
}
