/* Shapes · Circle, square and triangle
   unpack → feel each shape → draw it → spot it in real things → build with it → carry on a pattern */
import { INK, shuffle } from '../stage.js';
import { choose, dragAll, trace } from '../moves.js';
import { shape, ghost, outline, thing } from '../art.js';
import { LINES, PRAISE } from '../lines.js';

const COL = { circle: 'red', square: 'blue', triangle: 'yellow' }, KINDS = Object.keys(COL);
const lines = {
  ...LINES,
  open: ['Tap the box!', 'Hello! What is inside this box? Tap it!'],
  hi: 'Shapes! So many shapes!',
  circle: 'Circle!', square: 'Square!', triangle: 'Triangle!',
  m_circle: ['Tap the circle!', 'This is a circle. It is round, like a ball. Tap it, and watch it roll!'], r_circle: 'Wheee! Circles can roll.',
  m_square: ['Tap all 4 sides', 'This is a square. Tap every side, and count with me.'], r_square: 'Four sides! They are all the same.',
  m_triangle: ['Tap all 3 sides', 'This is a triangle. Tap every side.'], r_triangle: 'Three sides! That is a triangle.',
  d_circle: ['Draw a circle', 'Draw a circle. Go round and round, back to the start.'], d_square: ['Draw a square', 'Now draw a square.'], d_triangle: ['Draw a triangle', 'Now draw a triangle.'],
  s1: 'Which one is a circle?', s2: 'Which one is a square?', s3: 'Which one is a triangle?', s4: 'Which one is round, like a circle?',
  o1: 'Yes! The clock is a circle.', o2: 'Yes! The window is a square.', o3: 'Yes! The tent is a triangle.', o4: 'Yes! The football is round.',
  b1: ['Build the house', "Let's build a house! Put every shape in its place."], k1: 'Look! You built a house!',
  b2: ['Build the rocket', "Now, let's build a rocket!"], k2: 'Three, two, one. Blast off!',
  pat: ['What comes next?', 'Look at the pattern. What comes next?']
};

/* 1 · unpack the box */
async function unpack(s) {
  const b = s.put('gift', { at: [50, 60], w: 44, idle: 'sway', button: true, label: 'Box' }); s.ui.caption('Tap the box!'); s.asked = 'open'; s.help(() => b);
  await new Promise(go => b.onclick = () => { b.onclick = null; go(); });
  s.help(null); s.ui.caption(''); s.sfx.pop(); s.act(b, 'jump', 700); await s.wait(450); s.sfx.magic(); s.sparkle(b, { n: 60, power: 1.6 }); s.leave(b);
  const big = KINDS.map((k, i) => { const e = s.put(shape(k, COL[k]), { at: [50, 60], w: 38, z: 3, button: true, label: k, tap: () => { s.act(e, 'jump'); s.say(k); } }); s.glide(e, [20 + i * 30, 54, [28, 72, 50][i], [36, 36, 64][i]], 700); return e; });
  for (let i = 0; i < 9; i++) { const e = s.put(shape(KINDS[i % 3], ['green', 'orange', 'purple', 'red', 'blue', 'yellow'][i % 6]), { at: [50, 60], w: 9 + i % 3 * 2, idle: 'float' }); s.glide(e, [8 + i * 10.5, i % 2 ? 28 : 86, 8 + i * 10.5, i % 2 ? 20 : 88], 900); }
  await s.say('hi'); for (let i = 0; i < 3; i++) { s.act(big[i], 'jump', 700); s.sparkle(big[i], { n: 12 }); s.sfx.count(i); await s.say(KINDS[i]); } await s.wait(300);
}

/* 2 · a circle rolls; squares and triangles have sides to count */
async function meet(s) {
  const c = s.put(shape('circle', 'red'), { at: [50, 58, 50, 50], w: 50, button: true, label: 'circle' }); s.help(() => c);
  s.ask('m_circle'); await new Promise(go => c.onclick = () => { c.onclick = null; go(); }); s.help(null);
  s.sfx.whoosh(); const roll = c.querySelector('.act').animate([{ transform: 'none' }, { transform: 'translateX(34vw) rotate(300deg)', offset: .3 }, { transform: 'translateX(-34vw) rotate(-300deg)', offset: .75 }, { transform: 'none' }], { duration: 3000, easing: 'ease-in-out' }); void roll;
  s.sparkle(c); await s.wait(500); await s.say('r_circle'); await s.wait(900); await s.clear();
  const SIDE = { square: [[8, 11, 92, 11], [89, 8, 89, 92], [92, 89, 8, 89], [11, 92, 11, 8]], triangle: [[50, 11, 91, 88], [91, 88, 9, 88], [9, 88, 50, 11]] };
  for (const k of ['square', 'triangle']) {
    const e = s.put(shape(k, COL[k]), { at: [50, 58, 50, 50], w: 54, label: k }), svg = e.querySelector('svg'); e.removeAttribute('aria-hidden'); svg.style.pointerEvents = 'auto'; svg.style.overflow = 'visible';
    let n = 0; const total = SIDE[k].length;
    const all = new Promise(done => SIDE[k].forEach(([x, y, u, v]) => {
      const mk = (w, c, o) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); for (const [a, b] of Object.entries({ x1: x, y1: y, x2: u, y2: v, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', opacity: o })) l.setAttribute(a, b); svg.append(l); return l; };
      const show = mk(9, '#fff', .55), hit = mk(30, 'transparent', 1); hit.classList.add('side'); hit.setAttribute('pointer-events', 'stroke'); hit.setAttribute('role', 'button'); hit.setAttribute('aria-label', 'side'); hit.style.pointerEvents = 'stroke';
      hit.onclick = async () => {
        if (hit.dataset.on) return; hit.dataset.on = 1; hit.style.pointerEvents = 'none'; const q = ++n; show.setAttribute('stroke', [INK.pink, INK.green, INK.orange, INK.purple][q - 1]); show.setAttribute('opacity', 1); show.setAttribute('stroke-width', 13); s.sfx.count(q - 1);
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.textContent = q; for (const [a, b] of Object.entries({ x: (x + u) / 2 + ((x + u) / 2 - 50) * .32, y: (y + v) / 2 + ((y + v) / 2 - 50) * .32 + 6, 'text-anchor': 'middle', class: 'sidenum' })) t.setAttribute(a, b); svg.append(t);
        const h = s.say('n' + q); if (q === total) { await h; done(); }
      };
    }));
    s.help(() => svg.querySelector('.side:not([data-on])')); s.ask('m_' + k); await all; s.help(null); s.right(e, true); await s.say('r_' + k); await s.wait(300); await s.clear();
  }
}

/* 3 · draw them */
async function draw(s) {
  const P = { circle: 'M50 6A44 44 0 1 1 49.900 6', square: 'M10 10H90V90H10V10', triangle: 'M50 8L94 88H6L50 8' };
  for (const k of KINDS) {
    s.ask('d_' + k); const t = await trace(s, { d: [P[k]], box: '-14 -14 128 128', w: 11, size: 62, at: [50, 58, 50, 50], ink: INK[COL[k]] });
    const e = s.put(shape(k, COL[k]), { at: [50, 58, 50, 50], w: 50, z: 4 }); s.leave(t, 250); s.act(e, k === 'circle' ? 'spin' : 'cheer', 800); s.sparkle(e, { n: 30 }); s.sfx.magic(); await s.say(k); await s.clear();
  }
  await s.praise();
}

/* 4 · shapes are hiding in real things */
async function spot(s) {
  const T = { clock: 'k_clock', window: thing.window(), tent: thing.tent(), ball: 'football', gift: 'gift', melon: thing.melon(), book: 'book' };
  for (const [i, [win, kind, a, b]] of [['clock', 'circle', 'tent', 'gift'], ['window', 'square', 'ball', 'melon'], ['tent', 'triangle', 'clock', 'window'], ['ball', 'circle', 'melon', 'book']].entries()) {
    const opts = shuffle([win, a, b]).map((k, j) => ({ ok: k === win, el: s.put(T[k], { at: [20 + j * 30, 58, [28, 72, 50][j], [36, 36, 64][j]], w: 36, delay: j * 140, idle: 'bob', button: true, label: k }) }));
    s.ask('s' + (i + 1)); await choose(s, opts, { onRight: async o => { o.el.querySelector('.in').className = 'in'; o.el.querySelector('.in').insertAdjacentHTML('beforeend', outline(kind)); await s.say('o' + (i + 1)); await s.wait(300); } }); await s.clear();
  }
}

/* 5 · build */
async function build(s) {
  /* kind, colour, x, y, size: x and y are stage units from the middle of the building */
  const plans = [
    [['square', 'orange', 0, 13, 34], ['triangle', 'red', 0, -16, 37], ['circle', 'yellow', 0, -11, 11], ['square', 'blue', 0, 17, 13]],
    [['triangle', 'red', 0, -27, 22], ['square', 'blue', 0, -8, 21], ['square', 'yellow', 0, 10, 21], ['circle', 'orange', 0, -8, 12], ['triangle', 'green', -15, 13, 14], ['triangle', 'green', 15, 13, 14]]
  ];
  for (const [i, plan] of plans.entries()) {
    const off = ([, , x, y]) => `calc(var(--u) * ${x})|calc(var(--u) * ${y})`.split('|'), set = (e, p) => { const [x, y] = off(p); e.style.marginLeft = x; e.style.marginTop = y; };
    const C = [32, 60, 50, 42], places = plan.map((p, k) => { const e = s.put(ghost(p[0]), { at: C, w: p[4], delay: k * 90, button: true, label: 'place for a ' + p[0], z: k }); set(e, p); return e; });
    const trayL = plan.length === 4 ? [[66, 46], [87, 46], [66, 78], [87, 78]] : [[62, 44], [78, 44], [93, 44], [62, 76], [78, 76], [93, 76]], trayP = plan.length === 4 ? [[14, 80], [38, 80], [62, 80], [86, 80]] : [[18, 78], [50, 78], [82, 78], [18, 91], [50, 91], [82, 91]];
    const slots = shuffle(trayL.map((_, k) => k));
    const items = plan.map((p, k) => ({ p, k, el: s.put(shape(p[0], p[1]), { at: [...trayL[slots[k]], ...trayP[slots[k]]], w: Math.max(12, Math.min(20, p[4])), delay: 300 + k * 90, button: true, label: p[0] }) }));
    s.ask('b' + (i + 1));
    await dragAll(s, items, places, {
      stay: false, fits: (it, q) => { const t = plan[places.indexOf(q)]; return t[0] === it.p[0] && t[4] === it.p[4]; },
      onPlace: async (it, q) => { const t = plan[places.indexOf(q)]; q.dataset.full = 1; it.el.style.transition = 'left .3s, top .3s, width .3s, height .3s, margin .3s, transform .3s'; it.el.style.setProperty('--w', t[4]); s.place(it.el, C); set(it.el, t); it.el.style.zIndex = 10 + places.indexOf(q); it.el.classList.remove('drag'); q.style.visibility = 'hidden'; await s.say(it.p[0]); },
      onWrong: it => { const same = it.p[0]; s.say(same); }
    });
    const parts = items.map(x => x.el); s.sfx.good(); parts.forEach(e => s.act(e, 'grow', 500)); s.sparkle(parts[0], { n: 50, power: 1.4 });
    if (i) { s.say('k2'); await s.wait(2300); s.sfx.whoosh(); for (let n = 0; n < 8; n++) setTimeout(() => s.alive && s.sparkle(parts[2], { n: 16, power: .8, colours: ['#ff8a1f', '#ffc21a', '#fff'] }), n * 110); parts.forEach(e => { e.style.transition = 'transform 1.7s cubic-bezier(.6,0,.9,.5)'; e.style.setProperty('--dy', '-130vh'); }); await s.wait(1700); }
    else { s.put('sun', { at: [58, 30, 82, 24], w: 18, idle: 'sway' }); s.put('flower', { at: [14, 82, 14, 66], w: 16, idle: 'sway' }); s.put('k_tree', { at: [55, 78, 86, 60], w: 26 }); await s.say('k1'); await s.wait(700); }
    await s.clear();
  }
}

/* 6 · patterns */
async function pattern(s) {
  for (const [row, next, not] of [[['circle', 'square', 'circle', 'square'], 'circle', ['square', 'triangle']], [['triangle', 'circle', 'triangle', 'circle'], 'triangle', ['circle', 'square']], [['circle', 'square', 'triangle', 'circle', 'square'], 'triangle', ['circle', 'square']]]) {
    const n = row.length + 1, X = i => { const g = n === 5 ? 17 : 15; const x = 50 + (i - (n - 1) / 2) * g; return n === 5 ? [x, 48, [20, 50, 80, 34, 66][i], [30, 30, 30, 47, 47][i]] : [x, 48, [20, 50, 80][i % 3], i < 3 ? 30 : 47]; }, beads = [];
    for (let i = 0; i < row.length; i++) { beads.push(s.put(shape(row[i], COL[row[i]]), { at: X(i), w: 20 })); s.sfx.count(KINDS.indexOf(row[i]) * 2); await s.wait(330); }
    const gap = s.put('<b class="glyph" style="--c:#c98a3c">?</b>', { at: X(n - 1), w: 20, cls: 'slot' }); gap.classList.add('beat');
    const opts = shuffle([next, ...not]).map((k, i) => ({ k, ok: k === next, el: s.put(shape(k, COL[k]), { at: [28 + i * 22, 83, 20 + i * 30, 74], w: 24, delay: i * 120, button: true, label: k }) }));
    s.ask('pat');
    await choose(s, opts, {
      onWrong: async o => { await s.say(o.k); for (const [i, b] of beads.entries()) { s.act(b, 'jump', 400); s.sfx.count(KINDS.indexOf(row[i]) * 2); await s.wait(300); } return true; },
      onRight: async o => { await s.glideTo(o.el, gap, 450); s.leave(gap, 100); for (const [i, b] of [...beads, o.el].entries()) { s.act(b, 'jump', 450); s.sfx.count(KINDS.indexOf(row[i] || next) * 2); await s.wait(230); } await s.praise(); }
    }); await s.clear();
  }
}

export default {
  id: 'shapes', title: 'Shapes', subject: 'Colours and shapes', lang: 'en', bg: { src: 'hills', at: '50% 40%' }, packs: ['shapes', 'shared'],
  lines, praise: PRAISE, party: [shape('circle', 'red'), shape('square', 'blue'), shape('triangle', 'yellow'), shape('circle', 'green'), shape('square', 'purple'), shape('triangle', 'orange'), 'football', 'kite'],
  steps: [unpack, meet, draw, spot, build, pattern]
};
