/* The blackboard: a piece of chalk that writes, draws and colours, and a duster that wipes.
   This is how every idea is taught. The chalk moves by itself while the voice explains;
   then the child works on the same board. */
import { node } from './stage.js';
import { sfx } from './audio.js';
import { calm } from './fx.js';
import { load } from './moves.js';

export const CHALK = { white: '#fffdf2', red: '#ff8d7f', blue: '#8fd2ff', yellow: '#ffe46b', green: '#a8ee8a', orange: '#ffb964', purple: '#d6b1ff', pink: '#ffa6d0' };
const NS = 'http://www.w3.org/2000/svg';
/** a stick of chalk; its tip is the bottom left corner */
export const chalkStick = c => `<svg viewBox="0 0 100 100"><path d="M6 94L10 76L72 10Q80 2 89 11Q98 20 90 28L24 90z" fill="${c}" stroke="#00000038" stroke-width="3" stroke-linejoin="round"/><path d="M20 76L76 17" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg>`;
const DUSTER = '<svg viewBox="0 0 120 70"><rect x="6" y="6" width="108" height="34" rx="9" fill="#e2a45c" stroke="#8a5426" stroke-width="4"/><path d="M18 17H92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/><path d="M8 38H112V56Q112 64 104 64H16Q8 64 8 56z" fill="#5b6b8c" stroke="#38445f" stroke-width="4"/></svg>';

/* a stick that follows the drawing. Each drawing takes its own and puts it away at the end */
function hold(s, colour) {
  const e = node('div', 'stick', chalkStick(colour)); s.el.append(e);
  return {
    to(cv, x, y) { const r = cv.getBoundingClientRect(), b = s.el.getBoundingClientRect(); e.style.transform = `translate(${r.left - b.left + x * r.width / cv.width}px, ${r.top - b.top + y * r.height / cv.height}px) translateY(-100%)`; },
    drop() { e.style.opacity = 0; setTimeout(() => e.remove(), 250); }
  };
}
/* a drawing surface placed on the stage like any other thing */
function sheet(s, w, h, o) {
  const e = s.put('<i></i>', { at: o.at, w, h, z: o.z, button: o.button, tap: o.tap, label: o.label, from: 'none', cls: 'chalked ' + (o.cls || '') }), cv = document.createElement('canvas');
  const r = e.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(40, r.width * d | 0); cv.height = Math.max(40, r.height * d | 0);
  e.querySelector('.in').replaceChildren(cv); return [e, cv, cv.getContext('2d')];
}
/* little gaps, as real chalk leaves on a rough board */
function grain(g, x, y, r) {
  g.save(); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) { const a = Math.random() * 6.3, q = Math.sqrt(Math.random()) * r, z = r * (.05 + Math.random() * .1); g.globalAlpha = .35 + Math.random() * .5; g.fillRect(x + Math.cos(a) * q, y + Math.sin(a) * q, z * 1.6, z); }
  g.restore();
}
/* how much slower than the written times the chalk moves, so that small eyes can follow it */
const PACE = 1.4;
/* runs f(0…1) once per frame; never resolves when the activity has ended */
function play(s, ms, f) {
  return new Promise(done => {
    if (calm) { f(1); s.wait(80).then(done); return; }
    let t0 = 0, scratch = 0;
    const tick = t => {
      if (!s.alive) return;
      t0 = t0 || t; const k = Math.min(1, (t - t0) / (ms * PACE)); f(k); s.lastTouch = performance.now();
      if (t - scratch > 105) { scratch = t; sfx.scratch(); }
      if (k < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
}

/** Writes strokes one after another. o: d [svg paths], box [x, y, w, h], at, w (stage units), line, colour (one or a list),
    ms (for each stroke), before(i) may speak as stroke i begins; the next stroke waits for it. Returns the drawing. */
export async function write(s, o) {
  const [bx, by, bw, bh] = o.box, [e, cv, g] = sheet(s, o.w, o.w * bh / bw, o), k = cv.width / bw, r = (o.line || 8) * k / 2;
  g.lineCap = g.lineJoin = 'round';
  for (const [i, d] of o.d.entries()) {
    const c = [].concat(o.colour || CHALK.white), col = c[i % c.length], pen = hold(s, col), p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    const len = p.getTotalLength(), N = Math.max(8, len * k / Math.max(2, r * .4) | 0), pt = n => { const q = p.getPointAtLength(len * n / N); return [(q.x - bx) * k, (q.y - by) * k]; };
    let at = 0, last = pt(0); pen.to(cv, ...last);
    const said = o.before && o.before(i);
    await play(s, o.ms || Math.max(420, len * 9), f => {
      for (const goal = Math.round(N * f); at < goal;) { const q = pt(++at); g.strokeStyle = col; g.lineWidth = r * 2; g.beginPath(); g.moveTo(...last); g.lineTo(...q); g.stroke(); grain(g, ...last, r); last = q; }
      pen.to(cv, ...last);
    });
    pen.drop(); await said; await s.wait(110);
  }
  return e;
}

/** Writes a word. o: at, h (letter height in stage units), colour, first (another colour for its first letter), ms */
export async function writeWord(s, text, o) {
  await document.fonts.load('800 60px "Baloo 2"').catch(() => {}); await document.fonts.load('800 60px "Baloo Tamma 2"', 'ಅ').catch(() => {});
  if (!s.alive) return new Promise(() => {});
  const font = px => `800 ${px}px "Baloo 2", "Baloo Tamma 2"`, m = document.createElement('canvas').getContext('2d'); m.font = font(100);
  const [e, cv, g] = sheet(s, (m.measureText(text).width / 100 + .3) * o.h, o.h * 1.5, o), full = document.createElement('canvas'), G = full.getContext('2d'); full.width = cv.width; full.height = cv.height;
  const px = cv.height / 1.5, x = px * .15, y = px * 1.08; G.font = font(px); G.fillStyle = o.colour || CHALK.white; G.fillText(text, x, y);
  const letters = Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(q => q.segment) : [...text];
  if (o.first) { G.globalCompositeOperation = 'source-atop'; G.fillStyle = o.first; G.fillRect(0, 0, x + G.measureText(letters[0]).width, full.height); }
  for (let i = 0; i < full.width * full.height / (px * px) * 90; i++) grain(G, Math.random() * full.width, Math.random() * full.height, px * .11);
  const pen = hold(s, o.colour || CHALK.white);
  await play(s, o.ms || 260 * letters.length, f => { const w = cv.width * f; g.clearRect(0, 0, cv.width, cv.height); if (w >= 1) g.drawImage(full, 0, 0, w, cv.height, 0, 0, w, cv.height); pen.to(cv, w, px * (.75 + Math.sin(f * letters.length * 9) * .35)); });
  pen.drop(); return e;
}

/** Draws a picture in chalk. o: as put(), and ms, tint. colour(s, thing) later fills it in. */
export async function sketch(s, name, o) {
  const img = await load(`assets/chalk/${name}.webp`); if (!s.alive) return new Promise(() => {});
  const [e, cv, g] = sheet(s, o.w, o.w, o), pen = hold(s, o.tint || CHALK.white), N = cv.width, z = N / Math.max(img.width, img.height), w = img.width * z, h = img.height * z, X = (N - w) / 2, Y = (cv.height - h) / 2;
  const full = document.createElement('canvas'); full.width = N; full.height = cv.height; const G = full.getContext('2d'); G.drawImage(img, X, Y, w, h);
  if (o.tint) { G.globalCompositeOperation = 'source-in'; G.fillStyle = o.tint; G.fillRect(0, 0, N, N); }
  /* the chalk goes to and fro down the picture, and the lines appear under it */
  const mask = document.createElement('canvas'); mask.width = N; mask.height = cv.height; const M = mask.getContext('2d'); M.lineCap = 'round'; M.lineWidth = h * .3; const rows = 6, P = f => { const q = f * rows, i = q | 0; return [X + w * (i % 2 ? 1 - q + i : q - i), Y + h * f]; };
  let last = P(0);
  await play(s, o.ms || 850, f => {
    for (let i = 0; i < 4; i++) { const t = Math.min(1, f), q = P(t * .999); M.beginPath(); M.moveTo(...last); M.lineTo(...q); M.stroke(); last = q; }
    g.globalCompositeOperation = 'copy'; g.drawImage(f >= 1 ? full : mask, 0, 0); if (f < 1) { g.globalCompositeOperation = 'source-in'; g.drawImage(full, 0, 0); }
    pen.to(cv, ...last);
  });
  pen.drop(); e.dataset.pic = name; return e;
}
/** a chalk picture that is simply there, without the drawing */
export const drawn = (s, name, o) => { const e = s.put(`<img src="assets/chalk/${name}.webp" alt="" draggable="false">`, { ...o, cls: 'chalked ' + (o.cls || '') }); e.dataset.pic = name; return e; };
/** the chalk drawing fills with colour */
export function colour(s, e) {
  if (!e.dataset.pic || e.dataset.full) return; e.dataset.full = 1;
  const i = node('img', 'filled'); i.src = `assets/img/${e.dataset.pic}.webp`; i.alt = ''; i.draggable = false; e.querySelector('.in').append(i);
  s.sparkle(e, { n: 14, kind: 'dot' });
}

/** Something hides under a cloud of chalk dust, and a finger rubs it away. The hidden things are already on the board.
    o: at, w, h (stage units), dust (colour) */
export async function peek(s, o) {
  const e = s.put('<canvas class="rub"></canvas>', { at: o.at, w: o.w, h: o.h, z: 20, from: 'none' }), cv = e.querySelector('canvas'), g = cv.getContext('2d'), W = cv.width = 640, H = cv.height = Math.round(640 * o.h / o.w);
  e.removeAttribute('aria-hidden'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '?');
  for (let i = 0; i < 230; i++) { const a = Math.random() * 6.3, q = Math.sqrt(Math.random()), x = W / 2 + Math.cos(a) * q * W * .4, y = H / 2 + Math.sin(a) * q * H * .4, r = 50 + Math.random() * 28, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, o.dust || '#f3f1e6'); c.addColorStop(.62, (o.dust || '#f3f1e6') + 'd0'); c.addColorStop(1, (o.dust || '#f3f1e6') + '00'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.font = `800 ${H * .42}px "Baloo 2"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0002'; g.fillText('?', W / 2, H * .54);
  const cells = []; for (let x = 30; x < W; x += 36) for (let y = 30; y < H; y += 36) if (Math.hypot((x - W / 2) / W, (y - H / 2) / H) < .4) cells.push([x, y, 0]);
  s.help(() => e);
  await new Promise(done => {
    let last = null, n = 0; const R = 62;
    const rubAt = ev => {
      const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height, p = last || [x, y], k = Math.max(1, Math.hypot(x - p[0], y - p[1]) / 20 | 0);
      g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = R * 1.7; g.beginPath(); g.moveTo(...p); g.lineTo(x + .1, y); g.stroke();
      for (let i = 0; i <= k; i++) for (const c of cells) if (!c[2] && Math.hypot(c[0] - p[0] - (x - p[0]) * i / k, c[1] - p[1] - (y - p[1]) * i / k) < R) c[2] = 1;
      last = [x, y]; if (++n % 5 === 0) sfx.scratch();
      if (cells.filter(c => c[2]).length > cells.length * .62) { cv.onpointerdown = cv.onpointermove = null; done(); }
    };
    cv.onpointerdown = ev => { last = null; try { cv.setPointerCapture(ev.pointerId); } catch { /* fine */ } rubAt(ev); };
    cv.onpointermove = ev => last && rubAt(ev); cv.onpointerup = cv.onpointercancel = () => { last = null; };
  });
  s.help(null); sfx.magic(); s.sparkle(e, { n: 50, power: 1.4 }); e.style.transition = 'opacity .5s'; e.style.opacity = 0; e.style.pointerEvents = 'none'; setTimeout(() => e.remove(), 500);
}

/** A lesson opens with the chalk waiting on the board */
export async function takeChalk(s, caption = 'Tap the chalk!') {
  const c = s.put(chalkStick(CHALK.white), { at: [50, 56], w: 34, idle: 'sway', button: true, label: 'Chalk', cls: 'beat' });
  if (caption) { s.ui.caption(caption); s.asked = 'open'; } s.help(() => c);
  await new Promise(go => c.onclick = () => { c.onclick = null; go(); });
  s.help(null); s.ui.caption(''); s.sfx.pop(); s.sparkle(c, { n: 40, power: 1.3, colours: ['#fff', '#ffe46b', '#8fd2ff'] }); s.act(c, 'spin', 500); await s.wait(420); s.leave(c); await s.wait(250);
}

/** The duster wipes everything on the board away. */
export async function wipe(s) {
  const old = [...s.el.children].filter(e => !e.classList.contains('gone')); if (!old.length) return;
  if (calm) { old.forEach(e => s.leave(e)); return s.wait(300); }
  const box = node('div', 'wiping'), d = node('div', 'duster', DUSTER); box.append(...old); s.el.append(box, d); sfx.wipe();
  const ms = 780, W = s.el.clientWidth, H = s.el.clientHeight, w = d.offsetWidth;
  box.animate([{ clipPath: 'inset(-5% -5% -5% -5%)' }, { clipPath: 'inset(-5% -5% -5% 105%)' }], { duration: ms, fill: 'forwards' });
  d.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: `translate(${-w / 2 + (W + w) * i / 6 - w / 2}px, ${H * (i % 2 ? .78 : .16)}px) rotate(${i % 2 ? 78 : 102}deg)` })), { duration: ms, fill: 'forwards' });
  await s.wait(ms); box.remove(); d.remove();
}

/* how the figures are written, in a box of 0 0 100 100 */
export const DIGIT = {
  1: ['M32 25L54 6V94'], 2: ['M22 28C24 0 78 -2 78 30C78 54 36 70 20 94H82'], 3: ['M22 17C40 -4 78 4 76 27C74 42 58 47 42 47C64 47 82 54 80 72C78 100 32 102 18 80'],
  4: ['M58 6L14 66H88', 'M64 36V96'], 5: ['M32 8L26 46C44 34 82 38 80 67C78 100 34 102 18 82', 'M32 8H76']
};
/** the ways children really write each number: straight or with a foot, open or closed, in one go or in parts */
export const WAYS = {
  1: [['M50 4V96'], DIGIT[1], ['M32 22L54 4V96', 'M30 96H78']],
  2: [DIGIT[2], ['M18 26C24 0 76 0 74 28C70 52 44 78 34 88C20 98 14 80 30 82C48 84 64 98 88 92'], ['M22 14C40 0 72 2 74 22C74 40 40 70 18 96H84']],
  3: [DIGIT[3], ['M18 6H74L44 42C84 40 84 96 48 98C34 98 24 94 16 86'], ['M26 14C40 -2 66 4 66 22C66 38 54 44 40 46C78 44 86 74 72 90C58 102 28 100 14 86']],
  4: [DIGIT[4], ['M58 4L14 64H90', 'M60 28V98'], ['M22 4L20 56H84', 'M74 2V98'], ['M62 98V2L10 66H90']],
  5: [DIGIT[5], ['M78 6H30L26 46C44 34 82 38 80 67C78 100 34 102 18 82'], ['M30 6L26 46C44 34 82 38 80 67C78 100 34 102 18 82']]
};
