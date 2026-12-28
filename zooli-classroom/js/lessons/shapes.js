/* Shapes · Circle, square and triangle
   the board draws each shape → snapshots → feel each shape → spot it in real things → trace it → draw it alone → build with it */
import { INK, onBoard, shuffle } from '../stage.js';
import { choose, dragAll, trace } from '../moves.js';
import { shape, ghost, outline, thing } from '../art.js';
import { write, takeChalk } from '../board.js';
import { practise } from '../practise.js';
import { snapshots } from '../snapshots.js';
import { LINES, PRAISE } from '../lines.js';

const COL = { circle: 'red', square: 'blue', triangle: 'yellow' }, KINDS = Object.keys(COL);
const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello, hello! Are you ready for shapes? Tap the chalk, and watch the magic!'],
  hi: 'Ooh! The chalk is going to draw some shapes! And each one has a secret!',
  t_circle: 'Round and round and round it goes! A circle!', t_square: 'One, two, three, four sides. A square!', t_triangle: 'One, two, three sides. A triangle!',
  w_circle: ['Tap the circle!', 'Ooh! What could this circle turn into? Tap it, and see!'], w_square: ['Tap the square!', 'Ooh! What is hiding in the square? Tap it!'], w_triangle: ['Tap the triangle!', "And what could the triangle be? Let's see!"],
  i_circle: 'Surprise! It is a football!', i_square: 'Wow, look! It is a window!', i_triangle: 'Wow! It is a tent!',
  q_circle: ['Where is the circle?', 'Where is the circle? Tap it!'], q_square: ['Where is the square?', 'Where is the square? Tap it!'], q_triangle: ['Where is the triangle?', 'Where is the triangle? Tap it!'],
  circle: 'Circle!', square: 'Square!', triangle: 'Triangle!',
  photos: ['Tap a photo!', 'Wow, look, three photos! Can you find the shapes? Tap one, and see!'],
  s_circle: 'The wheels are circles. Round and round they go!', s_square: 'A square box. Pop! Hello, rabbit!', s_triangle: 'The sail is a triangle. The boat is sailing on the sea!', s_end: 'Circle! Square! Triangle!',
  m_circle: ['Tap the circle!', 'Look, a circle! It is round, like a ball! Tap it, and watch it roll!'], r_circle: 'Wheee! Circles can roll!',
  m_square: ['Tap all 4 sides', 'Look, a square! Tap every side, and count with me!'], r_square: 'Wow! Four sides! They are all the same!',
  m_triangle: ['Tap all 3 sides', 'Look, a triangle! Tap every side!'], r_triangle: 'Wow! Three sides! That is a triangle!',
  d_circle: ['Draw a circle', "Let's draw a circle! Round and round, back to the start!"], d_square: ['Draw a square', 'Now draw a square.'], d_triangle: ['Draw a triangle', 'Now draw a triangle.'],
  me_circle: ['Draw a circle', 'Now you draw, all by yourself! You can do it! Draw a circle!'], me_triangle: ['Draw a triangle', 'Ooh! Now draw a triangle, all by yourself!'], me_square: ['Draw a square', 'And now, draw a square.'],
  s1: 'Which one is a circle?', s2: 'Which one is a square?', s3: 'Which one is a triangle?', s4: 'Which one is round, like a circle?',
  o1: 'Yes! The clock is a circle.', o2: 'Yes! The window is a square.', o3: 'Yes! The tent is a triangle.', o4: 'Yes! The football is round.',
  b1: ['Build the house', "Yay! Let's build a house! Put every shape in its place!"], k1: 'Wow, look! You built a house!',
  b2: ['Build the rocket', "Woo hoo! Now, let's build a rocket!"], k2: 'Three! Two! One! Blast off!'
};

const P = { circle: 'M50 6A44 44 0 1 1 49.900 6', square: 'M10 10H90V90H10V10', triangle: 'M50 8L94 88H6L50 8' };
/* on the board: the chalk draws each shape, then the child finds them */
async function lesson(s) {
  await takeChalk(s); await s.say('hi'); const at = [[20, 50, 28, 32], [50, 50, 72, 32], [80, 50, 50, 62]], es = [];
  for (const [i, k] of KINDS.entries()) { const said = s.say('t_' + k), e = await write(s, { d: [P[k]], box: [-6, -6, 112, 112], line: 9, w: 40, at: at[i], colour: onBoard(INK[COL[k]]), ms: 2300, button: true, label: k }); es.push(e); await said; s.act(e, 'grow');
    /* it turns into something real, and back again */
    s.help(() => e); s.ask('w_' + k); await new Promise(go => e.onclick = () => { e.onclick = null; go(); }); s.help(null); s.ui.caption(''); s.sfx.magic(); s.sparkle(e, { n: 34 }); s.act(e, 'spin', 500);
    const real = s.put({ circle: 'football', square: thing.window(), triangle: thing.tent() }[k], { at: at[i], w: 38, z: 4, delay: 250 }); await s.say('i_' + k); await s.wait(400); s.leave(real); await s.wait(250); }
  for (const k of ['square', 'circle', 'triangle']) {
    s.ask('q_' + k); await choose(s, es.map((el, i) => ({ el, k: KINDS[i], ok: KINDS[i] === k })), { onWrong: o => s.say(o.k), onRight: async o => { const i = KINDS.indexOf(k), e = s.put(shape(k, COL[k]), { at: at[i], w: 36, z: 4 }); e.style.pointerEvents = 'none'; s.act(o.el, k === 'circle' ? 'spin' : 'cheer', 700); await s.say(k); } });
    es.forEach(e => e.classList.remove('dim', 'glow'));
  }
  await s.praise();
}

/* snapshots: the three shapes at work */
const snaps = s => snapshots(s, [{ id: 'circle', word: 'circle', say: 's_circle', sound: [['chuff', 200], ['toot', 1900]] }, { id: 'square', word: 'square', say: 's_square', sound: [['boing', 600], ['boing', 1100]] }, { id: 'triangle', word: 'triangle', say: 's_triangle', sound: [['splash', 300], ['splash', 1500]] }], { outro: 's_end' });

/* a circle rolls; squares and triangles have sides to count */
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

/* draw them */
async function draw(s) {
  for (const k of KINDS) {
    s.ask('d_' + k); const t = await trace(s, { carry: { circle: 'football', square: 'car', triangle: 'k_ladybird' }[k] || 'bee', d: [P[k]], box: '-14 -14 128 128', w: 11, size: 62, at: [50, 58, 50, 50], ink: INK[COL[k]] });
    const e = s.put(shape(k, COL[k]), { at: [50, 58, 50, 50], w: 50, z: 4 }); s.leave(t, 250); s.act(e, k === 'circle' ? 'spin' : 'cheer', 800); s.sparkle(e, { n: 30 }); s.sfx.magic(); s.cheer(); await s.say(k); await s.clear();
  }
  await s.praise();
}

/* draw them alone */
async function alone(s) {
  for (const k of ['circle', 'triangle', 'square']) {
    s.ask('me_' + k); const t = await practise(s, { d: [P[k]], not: KINDS.filter(q => q !== k).map(q => [P[q]]), colour: INK[COL[k]], ms: 1500 });
    const e = s.put(shape(k, COL[k]), { at: [50, 57, 50, 51], w: 50, z: 4 }); s.leave(t, 250); s.act(e, k === 'circle' ? 'spin' : 'cheer', 800); s.right(e, true); await s.say(k); await s.clear();
  }
  await s.praise();
}

/* shapes are hiding in real things */
async function spot(s) {
  const T = { clock: 'k_clock', window: thing.window(), tent: thing.tent(), ball: 'football', gift: 'gift', melon: thing.melon(), book: 'book' };
  for (const [i, [win, kind, a, b]] of [['clock', 'circle', 'tent', 'gift'], ['window', 'square', 'ball', 'melon'], ['tent', 'triangle', 'clock', 'window'], ['ball', 'circle', 'melon', 'book']].entries()) {
    const opts = shuffle([win, a, b]).map((k, j) => ({ ok: k === win, el: s.put(T[k], { at: [20 + j * 30, 58, [28, 72, 50][j], [36, 36, 64][j]], w: 36, delay: j * 140, idle: 'bob', button: true, label: k }) }));
    s.ask('s' + (i + 1)); await choose(s, opts, { onRight: async o => { o.el.querySelector('.in').className = 'in'; o.el.querySelector('.in').insertAdjacentHTML('beforeend', outline(kind)); await s.say('o' + (i + 1)); await s.wait(300); } }); await s.clear();
  }
}

/* build */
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

export default {
  id: 'shapes', title: 'Shapes', subject: 'Colours and shapes', lang: 'en', packs: ['shapes', 'shared'],
  lines, praise: PRAISE, sticker: 'football',
  steps: [lesson, snaps, meet, spot, draw, alone, build]
};
