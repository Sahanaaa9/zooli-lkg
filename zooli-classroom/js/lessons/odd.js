/* Odd one out · Which one does not belong, and why?
   a circle of friends and a visitor → the hand thinks aloud → four pictures, one stranger → now the other way: who may join? → open the windows and look */
import { shuffle, onBoard, INK } from '../stage.js';
import { choose } from '../moves.js';
import { shape } from '../art.js';
import { write } from '../board.js';
import { shutter, scene } from '../props.js';
import { demo, fill, grid } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const S = (k, c) => ({ pic: shape(k, c), name: `${c} ${k}` }), P = k => ({ pic: k, name: k.replace('k_', '').replace('banana2', 'banana') }), as = x => typeof x === 'string' ? P(x) : x;
const lines = {
  ...LINES,
  open: ['Tap the pictures!', 'Hello, hello! Who lives in this circle? Tap them!'], apple: 'An apple. It is a fruit.', banana: 'A banana. It is a fruit too!', mango: 'A mango. Also a fruit!', group: 'They are all fruits. They belong together.', visit: 'Beep beep! Here comes a bus. Is a bus a fruit?', bye: ['Tap the bus!', 'No! We cannot eat a bus! It is the odd one out. Tap it to say goodbye.'],
  show: ['Watch and think', 'A cow, a dog, a cat, and a ball. Three are animals. One is not.'], ball: 'The ball is not an animal. It is the odd one out!', turn: ['Ooh! Which one does not belong?', 'Yay, your turn! Three belong together! Which one does not?'],
  q: ['Which one does not belong?', 'Which one does not belong?'], q2: ['Find the odd one out', 'Look at all four. Find the odd one out!'],
  h1: 'That is a fruit, and there are more fruits. Look for something we cannot eat.', e1: 'Apple, banana and mango are fruits. The bus is not a fruit!',
  h2: 'That one drives, and so do two others. Which one cannot drive?', e2: 'The car, the bus and the train can drive. The rabbit hops!',
  h3: 'That is an animal. Look for something that is not alive.', e3: 'The cat, the frog and the cow are animals. The umbrella is not!',
  h4: 'That is a shape. Look for something that is not a shape.', e4: 'Circle, square and triangle are shapes. The duckling is an animal!',
  h5: 'That one can fly. Which one cannot fly?', e5: 'The bird, the bee and the butterfly can fly. The elephant cannot fly!',
  j1: ['Who belongs with them?', 'Now the other way round! These are all animals. Who may join them?'], j2: ['Who belongs with them?', 'These are all fruits. Which one may join them?'], j3: ['Which one belongs with them?', 'Look carefully. These are all round. Which one may join them?'], jn1: 'That is not an animal. Who is an animal?', jn2: 'That is not a fruit. Which one is a fruit?', jn3: 'That one has corners. Which one is round?', jy1: 'Yes! The rabbit is an animal too!', jy2: 'Yes! The apple is a fruit too!', jy3: 'Yes! The ball is round too!',
  win: ['Open the windows!', 'Knock knock! Who is there? Open all the windows!'], r1: ['Which one does not belong?', 'Now look. Which one does not belong?'], rh1: 'That is a circle. Look for a different shape.', re1: 'Three circles and one square. The colour did not matter!', rh2: 'That one is yellow. Which one is not yellow?', re2: 'The sun, the banana and the duckling are yellow. The apple is red!', rh3: 'That is something we wear. Which one do we not wear?', re3: 'We wear the cap, the shoes and the necklace. We do not wear a carrot!', end: 'Wow! You are such a super thinker!'
};
const thing = (s, x, o) => { const t = as(x); return s.put(t.pic, { button: true, label: t.name, ...o }); };
/* a chalk ring goes round the ones that belong */
const ring = (s, at, w, h, c = onBoard(INK.yellow)) => write(s, { d: [`M50 ${50 - h / w * 46}A46 ${h / w * 46} 0 1 1 49.900 ${50 - h / w * 46}`], box: [0, 50 - h / w * 50, 100, h / w * 100], w, at, line: 2.2, colour: c, ms: 900, z: 0 });
/** the answer is shown, not only told: the odd one leaves, the others come together, and the ring closes */
async function explain(s, os, say) {
  const odd = os.find(o => o.ok), rest = os.filter(o => !o.ok), at = [[32, 58, 22, 50], [50, 58, 50, 50], [68, 58, 78, 50]]; os.forEach(o => o.el.classList.remove('dim', 'glow', 'paper'));
  s.glide(odd.el, [89, 36, 80, 82], 700); await Promise.all(rest.map((o, i) => s.glide(o.el, at[i], 700))); const w = innerWidth > innerHeight; const r = ring(s, [50, 58, 50, 50], w ? 88 : 87, w ? 42 : 38), h = s.say(say); await r; rest.forEach((o, i) => setTimeout(() => s.act(o.el, 'jump'), i * 220)); await s.wait(700); s.act(odd.el, 'cheer', 800); await h; await s.wait(350);
}
const four = () => grid(4, { wide: 4, tall: 2, gap: 23, y: 56, pgap: 45, py: 50, pdy: 30 });

/* 1 · belonging together */
async function meet(s) {
  s.ui.caption('Tap the pictures!'); s.asked = 'open'; const w = innerWidth > innerHeight, at = [[32, 56, 22, 48], [50, 56, 50, 48], [68, 56, 78, 48]], ks = ['apple', 'banana', 'mango']; let left = 3, busy = false, done; const all = new Promise(r => done = r);
  const es = ks.map((k, i) => thing(s, k, { at: at[i], w: 25, idle: 'bob', delay: i * 120 })); s.help(() => !busy && es.find(e => !e.dataset.on));
  es.forEach((e, i) => e.onclick = async () => { s.act(e, 'jump'); if (busy || e.dataset.on) return; busy = true; e.dataset.on = 1; s.sfx.count(i); s.sparkle(e, { n: 14 }); await s.say(ks[i]); busy = false; if (!--left) done(); }); await all; s.help(null); s.ui.caption('');
  const h = s.say('group'); await ring(s, [50, 56, 50, 48], w ? 88 : 87, w ? 42 : 38); await h; const bus = thing(s, 'bus', { at: [89, 78, 72, 78], w: 30, from: 'right', z: 5 }); s.sfx.toot(); await s.say('visit'); es.forEach(e => s.act(e, 'no', 500));
  s.ask('bye'); s.help(() => bus); await new Promise(go => bus.onclick = () => { bus.onclick = null; go(); }); s.help(null); s.sfx.toot(); s.sparkle(bus); s.glide(bus, [-30, 78, -40, 78], 1500); await s.wait(500); await s.praise();
}

/* 2 · the hand thinks aloud, then the child tries */
async function show(s) {
  const at = four(), os = ['cow', 'dog', 'ball', 'cat'].map((k, i) => ({ ok: k === 'ball', el: thing(s, k, { at: at[i], w: 29, cls: 'paper', delay: i * 120 }) })); await s.ask('show'); await demo(s, os[2].el); s.sfx.good(); await explain(s, os, 'ball'); await s.clear();
  await round(s, ['mango', 'bus', 'apple', 'banana'], 'bus', 'turn', 'h1', 'e1');
}
async function round(s, ks, odd, ask, hint, why) {
  const at = four(), os = shuffle(ks).map((k, i) => ({ ok: k === odd, el: thing(s, k, { at: at[i], w: 29, cls: 'paper', delay: i * 120, idle: 'bob' }) }));
  s.ask(ask); await choose(s, os, { onWrong: () => s.say(hint), onRight: () => s.wait(500) }); await explain(s, os, why); await s.praise(); await s.clear();
}

/* 3 · other groups, a little harder each time */
async function find(s) {
  await round(s, ['car', 'bus', 'engine', 'rabbit'], 'rabbit', 'q', 'h2', 'e2'); await round(s, ['cat', 'frog', 'cow', 'umbrella'], 'umbrella', 'q2', 'h3', 'e3');
  await round(s, [S('circle', 'red'), S('square', 'blue'), S('triangle', 'green'), 'duckling'], 'duckling', 'q', 'h4', 'e4'); await round(s, ['bluebird', 'bee', 'butterfly', 'elephant'], 'elephant', 'q2', 'h5', 'e5');
}

/* 4 · the same thinking turned round: who may come into the circle? */
async function join(s) {
  const w = innerWidth > innerHeight;
  for (const [i, [ins, good, bad]] of [[['dog', 'frog', 'monkey'], 'rabbit', ['balloon', 'car']], [['banana', 'mango', 'thing'], 'apple', ['cap', 'bus']], [[S('circle', 'purple'), 'sun', 'football'], 'ball', [S('square', 'blue'), S('triangle', 'red')]]].entries()) {
    const list = ins.filter(k => k !== 'thing'), n = list.length + 1, at = grid(n, { wide: 4, tall: n, gap: 16.500, y: 46, pgap: n === 4 ? 21.500 : 27, py: 42 }), size = w ? 22 : n === 4 ? 18 : 22; ring(s, [50, 46, 50, 42], w ? 118 : 89, w ? 38 : 44);
    list.forEach((k, j) => { const e = thing(s, k, { at: at[j], w: size, delay: 300 + j * 120, tap: () => s.act(e, 'jump') }); }); const hole = { key: 1, el: s.put('<i></i>', { at: at[n - 1], w: size, cls: 'want', delay: 700, button: true, label: 'Empty place' }) };
    const low = grid(3, { wide: 3, tall: 3, gap: 25, y: 85, pgap: 31, py: 78 }), ps = shuffle([{ k: good, key: 1 }, ...bad.map(k => ({ k, key: 0 }))]).map((p, j) => ({ key: p.key, el: thing(s, p.k, { at: low[j], w: 24, delay: 700 + j * 120, idle: 'bob' }) }));
    s.ask('j' + (i + 1)); await fill(s, ps, [hole], { onWrong: () => s.say('jn' + (i + 1)), onDrop: p => p.el.style.setProperty('--w', size) }); s.el.querySelectorAll('.it:not(.want):not(.chalked)').forEach((e, j) => setTimeout(() => s.act(e, 'jump'), j * 60)); await s.say('jy' + (i + 1)); await s.praise(); await s.clear();
  }
}

/* 5 · windows to open, and the reason is a new one each time */
async function windows(s) {
  for (const [i, [ks, odd]] of [[[S('circle', 'red'), S('circle', 'blue'), S('circle', 'green'), S('square', 'red')], 3], [['sun', 'banana2', 'duckling', 'apple'], 3], [['cap', 'shoes', 'k_necklace', 'carrot'], 3]].entries()) {
    const at = four(), cs = ['green', 'purple', 'blue', 'red'], os = shuffle(ks.map((k, j) => ({ k, ok: j === odd }))).map((o, j) => ({ ...o, el: thing(s, o.k, { at: at[j], w: 29, cls: 'paper', from: 'none' }), lid: s.put(shutter(cs[j]), { at: at[j], w: 32, z: 4, button: true, label: 'Window', delay: j * 100 }) })); let left = 4;
    s.ask('win'); s.help(() => os.find(o => !o.open)?.lid);
    await new Promise(go => os.forEach((o, j) => o.lid.onclick = () => { if (o.open) return; o.open = true; s.sfx.pop(); s.sfx.count(4 - left); o.lid.style.transition = 'transform .4s, opacity .4s'; o.lid.querySelector('.act').animate([{ transform: 'none' }, { transform: 'scaleX(.05)' }], { duration: 350, fill: 'forwards' }); s.leave(o.lid, 340); s.act(o.el, 'cheer', 600); if (!--left) go(); })); s.help(null); await s.wait(450);
    s.ask('r1'); await choose(s, os, { onWrong: () => s.say('rh' + (i + 1)), onRight: () => s.wait(500) }); await explain(s, os, 're' + (i + 1)); await s.clear();
  }
  await s.say('end');
}

export default {
  id: 'odd', title: 'Odd one out', subject: 'Thinking', group: 2, lang: 'en', packs: ['odd', 'shared'],
  lines, praise: PRAISE, sticker: 'elephant', scene: scene.search, steps: [meet, show, find, join, windows]
};
