/* English · Letter A
   meet A → words that begin with A → write it → find it → hear it: yes or no → pack the A bag */
import { glyph, INK, shuffle } from '../stage.js';
import { choose, dragAll, trace } from '../moves.js';
import { LINES, PRAISE } from '../lines.js';

const word = w => `<b class="word"><span><i>${w[0].toUpperCase()}</i>${w.slice(1)}</span></b>`;
const FIRST = { ball: 'B', cat: 'C', dog: 'D', sun: 'S', bus: 'B' };
const lines = {
  ...LINES,
  open: ['Tap the bag!', 'Hello! Something is jumping in this bag. Tap it!'],
  hi: ['', 'It is the letter A!'],
  hi2: ['', 'Apple, ant and arrow all begin with A.'],
  bub: ['Pop the bubbles!', 'Pop the bubbles! What is inside?'],
  apple: 'A is for apple.', ant: 'A is for ant.', arrow: 'A is for arrow.',
  tr: ['Take the ant to the apple', 'The ant wants the apple! Put your finger on the green dot, and take the ant along the line.'],
  tr2: ['Write A again!', 'You wrote the letter A! Write it one more time.'],
  find: ['Find every A', 'The letters are floating away! Can you find all the letter A?'],
  all4: 'You found them all!',
  ...Object.fromEntries('MHVBO'.split('').map(l => ['is' + l, `That is the letter ${l}. Look for A.`])),
  ...Object.fromEntries(['apple', 'ball', 'ant', 'cat', 'arrow'].map(w => ['q_' + w, [`Does ${w} begin with A?`, `${w[0].toUpperCase() + w.slice(1)}! Does ${w} begin with A?`]])),
  y_apple: 'Yes! Apple begins with A.', y_ant: 'Yes! Ant begins with A.', y_arrow: 'Yes! Arrow begins with A.',
  y_ball: 'Right! Ball begins with B.', y_cat: 'Right! Cat begins with C.',
  bag: ['Put the A things in the bag', 'Put everything that begins with A into the bag.'],
  ...Object.fromEntries(Object.entries(FIRST).map(([w, l]) => ['b_' + w, `${w[0].toUpperCase() + w.slice(1)} begins with ${l}.`]))
};
const A_THINGS = { apple: 'apple', ant: 'ant', k_arrow: 'arrow' };

/* 1 · what is in the bag? */
async function bag(s) {
  const b = s.put('bag', { at: [50, 58], w: 48, idle: 'sway', button: true, label: 'Bag' });
  s.ui.caption('Tap the bag!'); s.asked = 'open'; s.help(() => b);
  await new Promise(go => b.onclick = () => { b.onclick = null; go(); });
  s.help(null); s.ui.caption(''); s.sfx.pop(); s.act(b, 'jump', 700); await s.wait(450);
  s.sfx.magic(); s.sparkle(b, { n: 60, power: 1.6 }); s.glide(b, [50, 84, 50, 82], 600); b.style.setProperty('--w', 30);
  const A = s.put(glyph('A', INK.red), { at: [50, 70], w: 52, button: true, label: 'A', z: 3, tap: () => { s.act(A, 'jump'); s.say('hi'); } }); s.glide(A, [50, 45, 50, 40], 700);
  await s.say('hi'); s.act(A, 'grow');
  const at = [[17, 60, 20, 62], [83, 60, 80, 62], [50, 84, 50, 82]];
  Object.keys(A_THINGS).forEach((k, i) => { const e = s.put(k, { at: [50, 78], w: 27, button: true, label: A_THINGS[k], tap: () => { s.act(e, 'jump'); s.say(A_THINGS[k]); } }); setTimeout(() => s.alive && (s.glide(e, at[i], 600), s.sfx.boing()), i * 420); });
  s.leave(b); await s.say('hi2'); await s.wait(500);
}

/* 2 · pop a bubble, meet a word */
async function bubbles(s) {
  const spots = [[20, 60, 26, 38], [50, 52, 74, 52], [80, 62, 28, 70]], ks = shuffle(Object.keys(A_THINGS)); let left = 3, busy = false, done; const all = new Promise(r => done = r);
  const bs = ks.map((k, i) => { const e = s.put(k, { at: spots[i], w: 38, cls: 'bubble shade', idle: 'float', from: 'bottom', ms: 1100, delay: i * 200, button: true, label: 'Bubble' }); return e; });
  s.help(() => !busy && bs.find(b => b.isConnected && !b.dataset.on));
  bs.forEach((b, i) => b.onclick = async () => {
    if (busy || b.dataset.on) return; busy = b.dataset.on = 1; s.sfx.pop(); s.sparkle(b, { n: 30, kind: 'dot', colours: ['#cdeeff', '#fff', '#ffd3ee'] }); s.leave(b, 150);
    const big = s.put(ks[i], { at: [50, 48, 50, 42], w: 44, z: 5 }), w = s.put(word(A_THINGS[ks[i]]), { at: [50, 83, 50, 66], w: 60, h: 18, z: 5, delay: 200 });
    bs.forEach(x => x !== b && x.classList.add('dim')); s.act(big, 'cheer', 800);
    await s.say(A_THINGS[ks[i]]); await s.wait(300);
    s.leave(big); s.leave(w); bs.forEach(x => x.classList.remove('dim')); await s.wait(250); busy = false; if (!--left) done();
  });
  s.ask('bub'); await all; s.help(null); await s.praise();
}

/* 3 · the ant walks along the letter */
async function write(s) {
  const d = ['M50 0L16 100', 'M50 0L84 100', 'M29 62L71 62'], o = { d, box: '-22 -14 144 132', w: 13, size: 72, at: [50, 57, 50, 52], ink: [INK.red, INK.orange, INK.blue] };
  const apple = s.put('apple', { at: [86, 72, 82, 82], w: 22, idle: 'bob' });
  s.ask('tr'); let t = await trace(s, { ...o, carry: 'ant' });
  s.act(t, 'cheer', 800); s.right(apple, true); await s.ask('tr2'); s.leave(t);
  t = await trace(s, { ...o, faint: true }); s.act(t, 'cheer', 800); await s.right(t);
}

/* 4 · a sky full of letters */
async function find(s) {
  /* three loose rows; the space below them stays free for the A's that are found */
  const spots = shuffle([[14, 33, 18, 26], [48, 30, 50, 30], [84, 34, 82, 26], [30, 48, 20, 45], [66, 47, 52, 49], [94, 56, 84, 45], [12, 64, 18, 64], [48, 66, 50, 68], [80, 68, 82, 64]]);
  const cs = Object.values(INK); let left = 4, over; const all = new Promise(r => over = r);
  const ls = [...'AAAAMHVBO'].map((l, i) => { const e = s.put(glyph(l, cs[i % cs.length]), { at: spots[i], w: 22, idle: 'float', delay: i * 70, button: true, label: l }); e.dataset.l = l; return e; });
  s.help(() => ls.find(e => e.dataset.l === 'A' && !e.dataset.on));
  for (const e of ls) e.onclick = async () => {
    if (e.dataset.on) return;
    if (e.dataset.l !== 'A') { s.wrong(e); return s.say('is' + e.dataset.l); }
    e.dataset.on = 1; const k = 4 - --left; s.sfx.count(k - 1); s.sparkle(e); s.act(e, 'spin', 600); await s.wait(250);
    e.querySelector('.in').className = 'in'; e.style.setProperty('--w', 17); await s.glide(e, [30 + k * 8, 89, 12.5 + k * 15, 87], 500);
    if (!left && !s.fin) { s.fin = 1; s.help(null); over(); }
  };
  s.ask('find'); await all; ls.filter(e => e.dataset.on).forEach((e, i) => setTimeout(() => s.act(e, 'jump'), i * 110)); s.sfx.good(); await s.say('all4');
}

/* 5 · blow the cloud away, then listen: does it begin with A? */
async function yesNo(s) {
  for (const k of ['apple', 'ball', 'k_arrow', 'cat']) {
    const w = A_THINGS[k] || k, isA = w[0] === 'a';
    const p = s.put(k, { at: [50, 50, 50, 42], w: 42, idle: 'bob', button: true, label: w, tap: () => { s.act(p, 'jump'); s.say('q_' + w); } });
    const yes = s.put('<svg viewBox="0 0 24 24"><path d="m9.500 19-7-7 2.800-2.800 4.200 4.200L18.700 4.200l2.800 2.800z"/></svg>', { at: [32, 82, 28, 76], w: 25, cls: 'round', button: true, label: 'Yes', delay: 500 });
    const no = s.put('<svg viewBox="0 0 24 24"><path d="M5.500 3 12 9.500 18.500 3 21 5.500 14.500 12l6.500 6.500-2.500 2.500-6.500-6.500L5.500 21 3 18.500 9.500 12 3 5.500z"/></svg>', { at: [68, 82, 72, 76], w: 25, cls: 'round no', button: true, label: 'No', delay: 620 });
    s.ask('q_' + w);
    await choose(s, [{ el: yes, ok: isA }, { el: no, ok: !isA }], { onRight: async () => { s.act(p, 'cheer', 800); const t = s.put(word(w), { at: [50, 82, 50, 60], w: 60, h: 17, z: 4 }); s.leave(yes, 200); s.leave(no, 200); await s.say('y_' + w); await s.wait(350); s.leave(t); }, onWrong: () => s.say(lines['b_' + w] ? 'b_' + w : w) });
    await s.clear();
  }
}

/* 6 · pack the bag */
async function pack(s) {
  const b = s.put('bag', { at: [50, 66, 50, 58], w: 42, button: true, label: 'Bag for A' }), a = s.put(glyph('A', INK.red), { at: [50, 72, 50, 63], w: 17, z: 1 }); a.style.pointerEvents = 'none';
  const spots = shuffle([[14, 46, 18, 32], [12, 80, 50, 34], [31, 62, 82, 32], [69, 62, 16, 82], [88, 46, 50, 86], [87, 80, 84, 82]]), items = [];
  ['apple', 'ant', 'k_arrow', 'dog', 'sun', 'bus'].forEach((k, i) => { const e = s.put(k, { at: spots[i], w: 22, delay: i * 90, button: true, label: A_THINGS[k] || k }); items.push({ el: e, k, to: k in A_THINGS ? b : null }); });
  s.ask('bag'); let left = 3;
  await new Promise(done => {
    s.help(() => { const it = items.find(i => i.to && !i.el.dataset.done); return it && [it.el, b]; });
    dragAll(s, items, [b], {
      stay: false, onWrong: it => { s.sfx.boing(); s.say('b_' + it.k); },
      onPlace: async it => { await s.glideTo(it.el, b, 300); s.sfx.drop(); s.act(b, 'munch', 500); s.leave(it.el, 200); const last = !--left; await s.say(A_THINGS[it.k]); if (last) done(); }
    });
    s.help(() => { const it = items.find(i => i.to && !i.el.dataset.done); return it && [it.el, b]; });
  });
  s.help(null); await s.right(b);
}

export default {
  id: 'letter-a', title: 'Letter A', subject: 'English', lang: 'en', bg: { src: 'clouds', at: '50% 30%' }, packs: ['letter-a', 'shared'],
  lines, praise: PRAISE, party: ['apple', 'ant', 'k_arrow', glyph('A', INK.red), glyph('A', INK.blue), glyph('A', INK.green), 'butterfly', 'kite'],
  steps: [bag, bubbles, write, find, yesNo, pack]
};
