/* Arrange the sequence · Numbers 1 to 5 in order
   build the stairs, one more each time → the hand starts a train → load the whole train → groups from fewest to most → the frog hops in order */
import { shuffle } from '../stage.js';
import { numberCard, cube, wagon, step, lily, flowers, scene } from '../props.js';
import { demo, fill, grid, img } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the star!', "Hello, hello! Tap the star, and let's build some stairs!"],
  s1: ['Tap for one more!', 'One block. Tap the star for one more!'], s2: 'One, two. One more!', s3: 'One, two, three. One more!', s4: 'One, two, three, four. One more!', s5: 'One, two, three, four, five!',
  climb: 'Wow! Each step is one more! Up, up, up we go!', order: 'One, two, three, four, five. That is the number order!',
  show: ['Watch the train', 'Oh no! The numbers are all mixed up! One goes first!'], two: ['What comes next?', 'After one comes two. Can you put it on the train?'], three: 'And after two comes three!',
  t3: ['Put 1, 2, 3 on the train', 'Yay, your turn! Put one, two, three on the train!'], t5: ['Fill the train: 1 to 5', 'Wow, a long, long train! Put the numbers in order, from one to five!'],
  h1: 'This is the first wagon. We start with one.', h2: 'One comes before this. One, and then?', h3: 'Count with me. One, two, and then?', h4: 'Count with me. One, two, three, and then?', h5: 'Count with me. One, two, three, four, and then?',
  go: 'Hooray! All in order! Off we go! Choo choo!',
  g: ['From the fewest to the most', 'Now there are no numbers! Count the ladybirds. Put the smallest group on the lowest step.'],
  gh1: 'This step is for just one ladybird.', gh2: 'This step is for two ladybirds.', gh3: 'This step is for three ladybirds.', gh4: 'This step is for four ladybirds.', gh5: 'The top step is for five ladybirds.', gd: 'Wow! One more on every step! Well done!',
  hop: ['Hop from 1 to 5', 'The frog wants to hop from one to five. Which one comes first?'], hop2: ['Hop from 1 flower to 5', 'Now count the flowers. Hop from one flower to five!'], frog: 'Hooray! The frog is home!'
};

/* 1 · each tap adds a tower that is one block taller */
async function stairs(s) {
  const X = n => [18 + n * 11, 0, 5 + n * 15.500, 0], base = [75, 76], size = [12, 13.500], tall = innerHeight > innerWidth, w = size[+tall], towers = [];
  const high = w * 100 / (tall ? 134 : 84) * (tall ? .9 : .98), star = s.put('star', { at: [12, 64, 18, 32], w: 24, idle: 'sway', cls: 'beat', button: true, label: 'Star', z: 6 });
  s.ui.caption('Tap the star!'); s.asked = 'open';
  for (let n = 1; n <= 5; n++) {
    s.help(() => star); await new Promise(go => star.onclick = () => { star.onclick = null; go(); }); s.help(null); s.sfx.pop(); s.act(star, 'spin', 500); s.sparkle(star, { n: 12 });
    const mine = []; for (let i = 0; i < n; i++) { const [x, , px] = X(n); mine.push(s.put(cube(n), { at: [x, base[0] - i * high, px, base[1] - i * high], w, from: 'top', ms: 420 })); s.sfx.count(i); await s.wait(230); }
    towers.push({ n, mine, card: s.put(numberCard(n), { at: [X(n)[0], base[0] + 11.500, X(n)[2], base[1] + 8], w: 9, h: 10.800, delay: 200 }) }); await s.ask('s' + n);
  }
  s.ui.caption(''); star.classList.remove('beat'); s.leave(star);
  const d = s.put('duckling', { at: [9, 78, 50, 91], w: 17, z: 7 }); s.say('climb');
  for (const t of towers) { await s.glideTo(d, t.mine[t.n - 1], 420, 0, -1); s.sfx.count(t.n - 1); s.act(d, 'jump', 350); s.act(t.card, 'grow'); t.mine.forEach(m => s.act(m, 'grow', 400)); await s.wait(260); }
  s.sparkle(d, { n: 40 }); await s.say('order');
}

/* a train with n wagons, and its number cards in a heap */
function train(s, n, deck) {
  const long = n > 3, W = long ? 23 : 28, at = long ? [0, 1, 2, 3, 4, 5].map(i => [11 + i * 15.800, 46, [20, 51, 81, 20, 51, 81][i], [32, 32, 32, 55, 55, 55][i]]) : [0, 1, 2, 3].map(i => [15 + i * 23, 46, [27, 73, 27, 73][i], [30, 30, 52, 52][i]]);
  const engine = s.put('engine', { at: at[0], w: W + 2, from: 'right', z: 2 }), wag = [], holes = [];
  for (let i = 1; i <= n; i++) {
    const a = at[i]; wag.push(s.put(wagon(i), { at: [a[0], a[1] + 5, a[2], a[3] + 3], w: W, h: W * .93, from: 'right', delay: i * 90, z: 2, cls: 'prop' }));
    holes.push({ key: i, el: s.put('<i></i>', { at: [a[0], a[1] - 9.500, a[2], a[3] - 6], w: W * .56, h: W * .67, delay: 500 + i * 90, cls: 'want', button: true, label: 'Empty wagon', z: 1 }) });
  }
  const low = grid(n, { wide: 5, tall: 3, gap: long ? 17 : 22, y: 85, pgap: 30, py: 82, pdy: 18 });
  const cards = deck.map((k, i) => ({ key: k, el: s.put(numberCard(k), { at: low[i], w: W * .56, h: W * .67, delay: 600 + i * 90, button: true, label: String(k), cls: 'numcard' }) }));
  return { engine, wag, holes, cards, async leave() {
    s.sfx.toot(); await s.say('go'); s.sfx.chuff(); const all = [engine, ...wag, ...cards.map(c => c.el)]; all.forEach(e => { const n = k => parseFloat(e.style.getPropertyValue('--' + k)); s.glide(e, [n('x') - 125, n('y'), n('px') - 130, n('py')], 1700); }); await s.wait(1500);
  } };
}
const mixed = n => { const a = Array.from({ length: n }, (_, i) => i + 1); let d; do d = shuffle(a); while (d.every((v, i) => v === i + 1)); return d; };

/* 2 · the hand puts the first number on, the child goes on */
async function show(s) {
  const t = train(s, 3, [3, 1, 2]); await s.wait(700); s.ask('show'); await s.wait(2600);
  const one = t.cards.find(c => c.key === 1); await demo(s, one.el, t.holes[0].el); one.el.dataset.done = 1; one.el.style.zIndex = 5; t.holes[0].el.dataset.full = 1; s.sfx.count(0); s.sparkle(one.el); await s.say('n1');
  s.ask('two'); await fill(s, t.cards.filter(c => c.key > 1), t.holes.slice(1), { onWrong: (p, h) => s.say('h' + h.key), onDrop: p => s.sfx.count(p.key - 1), onFill: (p) => s.say(p.key === 2 ? 'three' : 'n' + p.key) });
  await count(s, t); await t.leave();
}
async function count(s, t) { for (const c of [...t.cards].sort((a, b) => a.key - b.key)) { s.act(c.el, 'jump', 450); s.sfx.count(c.key - 1); await s.say('n' + c.key); } }

/* 3 · a short train, then the long one */
async function load(s) {
  for (const n of [3, 5]) {
    const t = train(s, n, mixed(n)); s.ask('t' + n);
    await fill(s, t.cards, t.holes, { onWrong: (p, h) => s.say('h' + h.key), onDrop: p => s.sfx.count(p.key - 1), onFill: p => s.say('n' + p.key) });
    s.right(null, true); await count(s, t); await t.leave(); await s.clear();
  }
}

/* 4 · the order again, with amounts instead of numerals */
const herd = n => `<i class="grp g${n}">${img('k_ladybird').repeat(n)}</i>`;
async function amounts(s) {
  const at = [1, 2, 3, 4, 5].map(n => [10 + (n - 1) * 20, 55 - (n - 1) * 6, 10 + (n - 1) * 20, 59 - (n - 1) * 5]);
  at.forEach((a, i) => s.put(step(i + 1), { at: [a[0], a[1] + 12, a[2], a[3] + 6.700], w: 17 + (innerWidth > innerHeight ? 9 : 0), h: 5.500, delay: i * 110, z: 1, cls: 'prop' }));
  const w = innerWidth > innerHeight ? 17 : 15.500, holes = at.map((a, i) => ({ key: i + 1, el: s.put('<i></i>', { at: a, w, delay: i * 110, cls: 'want', button: true, label: 'Empty step' }) }));
  const low = grid(5, { wide: 5, tall: 3, gap: 19, y: 86, pgap: 29, py: 83, pdy: 15 }), pieces = mixed(5).map((k, i) => ({ key: k, el: s.put(herd(k), { at: low[i], w, delay: 500 + i * 90, button: true, label: `${k} ladybirds`, cls: 'paper' }) }));
  s.ask('g'); await fill(s, pieces, holes, { onWrong: (p, h) => s.say('gh' + h.key), onDrop: p => s.sfx.count(p.key - 1), onFill: p => s.say('n' + p.key) });
  for (const p of [...pieces].sort((a, b) => a.key - b.key)) { s.act(p.el, 'jump', 450); s.sfx.count(p.key - 1); await s.wait(300); } s.right(pieces.find(p => p.key === 5).el, true); await s.say('gd');
}

/* 5 · from memory: lily pads lie anywhere, and the frog hops only in the right order */
const PADS = [[30, 74, 27, 47], [47, 44, 72, 38], [60, 80, 50, 63], [73, 48, 76, 78], [89, 76, 26, 81]];
async function hop(s) {
  for (const [round, face] of [n => `<b class="glyph" style="--c:#fff">${n}</b>`, n => `<span class="in" style="inset:18% 26% 22%">${flowers(n)}</span>`].entries()) {
    const spots = shuffle(PADS), pads = spots.map((at, i) => { const e = s.put(lily(), { at, w: 30, h: 18, delay: i * 90, idle: 'float', button: true, label: `Lily pad ${i + 1}` }); e.querySelector('.in').insertAdjacentHTML('beforeend', face(i + 1)); return e; });
    const frog = s.put('frog', { at: [10, 47, 22, 27], w: 24, z: 8, from: 'left' }); frog.style.pointerEvents = 'none'; let n = 0, busy = false, miss = 0, done; const all = new Promise(r => done = r);
    s.help(() => !busy && pads[n]);
    pads.forEach((p, i) => p.onclick = async () => {
      if (busy || i < n) return; if (i !== n) { s.wrong(p); if (++miss > 1) { pads[n].classList.add('glow'); setTimeout(() => pads[n]?.classList.remove('glow'), 2200); } return s.say(n ? 'h' + (n + 1) : 'again'); }
      busy = true; s.sfx.boing(); s.act(frog, 'jump', 520); await s.glideTo(frog, p, 520, 0, -.55); s.sfx.splash(); s.sfx.count(n); s.act(p, 'grow'); s.sparkle(p, { n: 14, kind: 'dot', colours: ['#fff', '#8fd2ff'] }); p.classList.remove('glow'); if (n < 4) s.clap(p);
      const h = s.say('n' + ++n); miss = 0; if (n === 5) { s.help(null); await h; done(); } else busy = false;
    });
    s.ask(round ? 'hop2' : 'hop'); await all; s.right(frog, true); await s.say('frog'); await s.praise(); await s.clear();
  }
}

export default {
  id: 'sequence', title: 'Arrange the sequence', subject: 'Numbers 1 to 5', group: 2, lang: 'en', packs: ['sequence', 'shared'],
  lines, praise: PRAISE, sticker: 'engine', scene: scene.rails, steps: [stairs, show, load, amounts, hop]
};
