/* Sort it out · First by colour, then by kind
   each basket has a colour → the hand sorts one → nine things, three baskets → fruits, animals and vehicles go home → somebody mixed them up! */
import { shuffle, INK } from '../stage.js';
import { dragAll } from '../moves.js';
import { basket, home, scene } from '../props.js';
import { demo, grid } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const RED = ['apple', 'car', 'rose', 'balloon', 'cup_r'], BLUE = ['bluebird', 'umbrella', 'butterfly', 'cup_b'], YELLOW = ['banana2', 'sun', 'duckling', 'cup_y'];
const COLOUR = { red: RED, blue: BLUE, yellow: YELLOW }, KIND = { fruit: ['apple', 'banana', 'mango'], animal: ['cow', 'cat', 'rabbit'], vehicle: ['bus', 'engine', 'car'] };
const NAME = { apple: 'apple', car: 'car', rose: 'rose', balloon: 'balloon', cup_r: 'cup', bluebird: 'bird', umbrella: 'umbrella', butterfly: 'butterfly', cup_b: 'cup', banana2: 'banana', banana: 'banana', sun: 'sun', duckling: 'duckling', cup_y: 'cup', mango: 'mango', cow: 'cow', cat: 'cat', rabbit: 'rabbit', bus: 'bus', engine: 'train', panda: 'panda', monkey: 'monkey' };
const lines = {
  ...LINES,
  open: ['Tap a basket!', 'Hello, hello! Look, three baskets! What goes inside? Tap one!'], o_red: 'The red basket is for red things, like a red ladybird!', o_blue: 'The blue basket is for blue things, like a blue ball!', o_yellow: 'The yellow basket is for yellow things, like a yellow star!', more: ['Tap another basket!', 'Tap another basket!'], know: 'Red with red, blue with blue, yellow with yellow. That is sorting!',
  show: ['Watch the apple', 'Ooh! Where does the apple go? The apple is red! So it goes into the red basket!'], turn: ['Drag it to its basket', 'Yay, your turn! What colour is the umbrella? Put it into its basket!'],
  all: ['Sort by colour', 'Oh wow, what a mess! Put every thing into the basket of its own colour!'], h_red: 'Look, it is red. Find the red basket.', h_blue: 'Look, it is blue. Find the blue basket.', h_yellow: 'Look, it is yellow. Find the yellow basket.', p_red: 'Red!', p_blue: 'Blue!', p_yellow: 'Yellow!', neat: 'Hooray! Everything is sorted by colour!',
  kinds: ['Sort them: fruits, animals, vehicles', 'Now colour does not matter! Fruits go in the crate. Animals go to the farm. Things that drive go to the garage.'], k_fruit: 'A fruit!', k_animal: 'An animal!', k_vehicle: 'It has wheels! It drives!',
  w_fruit: 'We can eat this. It is a fruit!', w_animal: 'This one is alive. It is an animal!', w_vehicle: 'This has wheels, and it drives. Take it to the garage.', homes: 'Hooray! Everyone is home!',
  oops: ['Who is in the wrong place?', 'Oh no! The wind mixed them up. Find the ones in the wrong place, and take them home.'], fine: 'This one is in the right place already.', fixed: 'Woo hoo! You fixed it all! What a super sorter!'
};
/* a sorted thing sits in its basket, peeping over the rim */
function tuck(s, it, p) { const n = +p.dataset.n || 0; p.dataset.n = n + 1; const e = it.el; e.style.zIndex = 2; e.style.setProperty('--w', 14); s.glideTo(e, p, 320, [-.27, .02, .29, -.12, .16][n % 5], -.42); s.sfx.drop(); s.act(p, 'munch', 500); }
const COLS = ['red', 'blue', 'yellow'];
const baskets = (s, y = 80, py = 80) => COLS.map((c, i) => ({ c, el: s.put(basket(c), { at: [18 + i * 32, y, 17 + i * 33, py], w: innerWidth > innerHeight ? 36 : 27.500, h: innerWidth > innerHeight ? 23.500 : 18, z: 4, delay: i * 130, button: true, label: c + ' basket' }) }));

/* 1 · tap a basket: something of its colour falls in */
async function meet(s) {
  s.ui.caption('Tap a basket!'); s.asked = 'open'; const bs = baskets(s), first = { red: 'k_ladybird', blue: 'ball', yellow: 'star' }; let left = 3, busy = false, done; const all = new Promise(r => done = r);
  s.help(() => !busy && bs.find(b => !b.on)?.el);
  bs.forEach(b => b.el.onclick = async () => {
    if (busy) return; if (b.on) return s.act(b.el, 'jump'); busy = b.on = true; s.sfx.boing(); s.act(b.el, 'jump'); const [x, , px] = s.where(b.el), e = s.put(first[b.c], { at: [x, 38, px, 42], w: 27, from: 'top', z: 6 }), h = s.say('o_' + b.c);
    await s.wait(1500); s.sparkle(e, { n: 16, colours: [INK[b.c], '#fff'] }); s.act(e, 'cheer', 700); await h; tuck(s, { el: e }, b.el); await s.wait(400); busy = false; if (--left) s.ask('more'); else done();
  });
  await all; s.help(null); s.ui.caption(''); bs.forEach((b, i) => setTimeout(() => s.act(b.el, 'jump'), i * 150)); await s.say('know');
}

/* 2 · the hand sorts an apple; the child sorts the next ones */
async function show(s) {
  const bs = baskets(s), a = s.put('apple', { at: [50, 38, 50, 42], w: 30 }), h = s.ask('show'); await s.wait(2300); s.sparkle(a, { n: 24, colours: [INK.red, '#fff'] }); await h; await demo(s, a, bs[0].el); tuck(s, { el: a }, bs[0].el); s.sfx.good(); await s.say('p_red');
  for (const [k, c] of [['umbrella', 'blue'], ['banana2', 'yellow']]) { const e = s.put(k, { at: [50, 38, 50, 42], w: 32, button: true, label: k, idle: 'bob' }), it = { el: e, c }; if (c === 'blue') s.ask('turn'); await sortAll(s, [it], bs); }
  await s.praise();
}
const sortAll = (s, items, bs) => dragAll(s, items, bs.map(b => b.el), { stay: false, fits: (it, p) => bs.find(b => b.el === p).c === it.c, onWrong: it => s.say((COLOUR[it.c] ? 'h_' : 'w_') + it.c), onPlace: (it, p) => { tuck(s, it, p); return s.say((COLOUR[it.c] ? 'p_' : 'k_') + it.c); } });

/* 3 · nine things at once */
async function colours(s) {
  const bs = baskets(s, 82, 85), at = grid(9, { wide: 5, tall: 3, gap: 17, y: 39, dy: 26, pgap: 31, py: 44, pdy: 17 });
  const items = shuffle(COLS.flatMap(c => shuffle(COLOUR[c]).slice(0, 3).map(k => ({ k, c })))).map((it, i) => ({ ...it, el: s.put(it.k, { at: at[i], w: 21, from: 'top', delay: i * 80, button: true, label: NAME[it.k] }) }));
  s.ask('all'); await sortAll(s, items, bs); bs.forEach((b, i) => setTimeout(() => { s.act(b.el, 'jump'); s.sparkle(b.el); }, i * 200)); await s.say('neat'); await s.praise();
}

/* 4 · the same things can be sorted another way */
const KINDS = ['fruit', 'animal', 'vehicle'];
const homes = (s, y, py) => KINDS.map((c, i) => ({ c, el: s.put(home[c](), { at: [18 + i * 32, y, 17 + i * 33, py], w: innerWidth > innerHeight ? 38 : 28, h: innerWidth > innerHeight ? 24.700 : 18.200, z: 4, delay: i * 130, button: true, label: { fruit: 'Fruit crate', animal: 'Farm', vehicle: 'Garage' }[c] }) }));
async function kinds(s) {
  const hs = homes(s, 82, 85), at = grid(9, { wide: 5, tall: 3, gap: 17, y: 39, dy: 26, pgap: 31, py: 44, pdy: 17 }), said = s.ask('kinds');
  const items = shuffle(KINDS.flatMap(c => KIND[c].map(k => ({ k, c })))).map((it, i) => ({ ...it, el: s.put(it.k, { at: at[i], w: 22, from: 'top', delay: i * 80, button: true, label: NAME[it.k] }) }));
  void said; await sortAll(s, items, hs); hs.forEach((b, i) => setTimeout(() => { s.act(b.el, 'jump'); s.sparkle(b.el); }, i * 200)); await s.say('homes'); await s.praise();
}

/* 5 · everything is sorted already, but not all of it well */
async function fix(s) {
  for (const [round, plan] of [{ fruit: ['apple', 'cow', 'mango'], animal: ['dog', 'cat', 'bus'], vehicle: ['engine', 'car', 'banana'] }, { fruit: ['banana', 'car', 'engine'], animal: ['mango', 'rabbit', 'panda'], vehicle: ['bus', 'monkey', 'apple'] }].entries()) {
    const kind = k => Object.keys(KIND).find(c => [...KIND[c], ...({ animal: ['dog', 'panda', 'monkey'] }[c] || [])].includes(k)), hs = homes(s, 80, 80), items = [];
    for (const [i, h] of hs.entries()) for (const [j, k] of plan[h.c].entries()) {
      const at = [18 + i * 32 + [-8.500, 0, 8.500][j], [55, 40, 55][j], 17 + i * 33 + [-7.500, 0, 7.500][j], [66, 55, 66][j]], e = s.put(k, { at, w: innerWidth > innerHeight ? 17 : 14.500, delay: 300 + i * 150 + j * 80, button: true, label: k, z: 5 });
      if (kind(k) !== h.c) items.push({ k, c: kind(k), el: e }); else e.addEventListener('click', () => { s.act(e, 'jump'); s.sfx.boing(); s.say('fine'); });
    }
    s.ask('oops'); await sortAll(s, items, hs); hs.forEach((b, i) => setTimeout(() => { s.act(b.el, 'jump'); s.sparkle(b.el); }, i * 160)); await s.say(round ? 'fixed' : 'homes'); await s.clear();
  }
}

export default {
  id: 'sort', title: 'Sort it out', subject: 'Colours and kinds', group: 2, lang: 'en', packs: ['sort', 'shared'],
  lines, praise: PRAISE, sticker: 'k_ladybird', scene: scene.market, steps: [meet, show, colours, kinds, fix]
};
