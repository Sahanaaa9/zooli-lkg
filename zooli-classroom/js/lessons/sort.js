/* Sort it out · Sorting by colour
   each basket has a colour → the hand sorts one → nine things, three baskets */
import { shuffle, INK } from '../stage.js';
import { dragAll } from '../moves.js';
import { basket, scene } from '../props.js';
import { demo, grid } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const RED = ['apple', 'car', 'rose', 'balloon', 'cup_r'], BLUE = ['bluebird', 'umbrella', 'butterfly', 'cup_b'], YELLOW = ['banana2', 'sun', 'duckling', 'cup_y'];
const COLOUR = { red: RED, blue: BLUE, yellow: YELLOW };
const NAME = { apple: 'apple', car: 'car', rose: 'rose', balloon: 'balloon', cup_r: 'cup', bluebird: 'bird', umbrella: 'umbrella', butterfly: 'butterfly', cup_b: 'cup', banana2: 'banana', banana: 'banana', sun: 'sun', duckling: 'duckling', cup_y: 'cup' };
const lines = {
  ...LINES,
  open: ['Tap a basket!', 'Hello, hello! Look, three baskets! What goes inside? Tap one!'], o_red: 'The red basket is for red things, like a red ladybird!', o_blue: 'The blue basket is for blue things, like a blue ball!', o_yellow: 'The yellow basket is for yellow things, like a yellow star!', more: ['Tap another basket!', 'Tap another basket!'], know: 'Red with red, blue with blue, yellow with yellow. That is sorting!',
  show: ['Watch the apple', 'Ooh! Where does the apple go? The apple is red! So it goes into the red basket!'], turn: ['Drag it to its basket', 'Yay, your turn! What colour is the umbrella? Put it into its basket!'],
  all: ['Sort by colour', 'Oh wow, what a mess! Put every thing into the basket of its own colour!'], h_red: 'Look, it is red. Find the red basket.', h_blue: 'Look, it is blue. Find the blue basket.', h_yellow: 'Look, it is yellow. Find the yellow basket.', p_red: 'Red!', p_blue: 'Blue!', p_yellow: 'Yellow!', neat: 'Hooray! Everything is sorted by colour!'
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
    await s.upTo(.6); s.sparkle(e, { n: 16, colours: [INK[b.c], '#fff'] }); s.act(e, 'cheer', 700); await h; tuck(s, { el: e }, b.el); await s.wait(400); busy = false; if (--left) s.ask('more'); else done();
  });
  await all; s.help(null); s.ui.caption(''); bs.forEach((b, i) => setTimeout(() => s.act(b.el, 'jump'), i * 150)); await s.say('know');
}

/* 2 · the hand sorts an apple; the child sorts the next ones */
async function show(s) {
  const bs = baskets(s), a = s.put('apple', { at: [50, 38, 50, 42], w: 30 }), h = s.ask('show'); await s.upTo(.5); s.sparkle(a, { n: 24, colours: [INK.red, '#fff'] }); await h; await demo(s, a, bs[0].el); tuck(s, { el: a }, bs[0].el); s.sfx.good(); await s.say('p_red');
  for (const [k, c] of [['umbrella', 'blue'], ['banana2', 'yellow']]) { const e = s.put(k, { at: [50, 38, 50, 42], w: 32, button: true, label: k, idle: 'bob' }), it = { el: e, c }; if (c === 'blue') s.ask('turn'); await sortAll(s, [it], bs); }
  await s.praise();
}
const sortAll = (s, items, bs) => dragAll(s, items, bs.map(b => b.el), { stay: false, fits: (it, p) => bs.find(b => b.el === p).c === it.c, onWrong: it => s.say('h_' + it.c), onPlace: (it, p) => { tuck(s, it, p); return s.say('p_' + it.c); } });

/* 3 · nine things at once */
async function colours(s) {
  const bs = baskets(s, 82, 85), at = grid(9, { wide: 5, tall: 3, gap: 17, y: 39, dy: 26, pgap: 31, py: 44, pdy: 17 });
  const items = shuffle(COLS.flatMap(c => shuffle(COLOUR[c]).slice(0, 3).map(k => ({ k, c })))).map((it, i) => ({ ...it, el: s.put(it.k, { at: at[i], w: 21, from: 'top', delay: i * 80, button: true, label: NAME[it.k] }) }));
  s.ask('all'); await sortAll(s, items, bs); bs.forEach((b, i) => setTimeout(() => { s.act(b.el, 'jump'); s.sparkle(b.el); }, i * 200)); await s.say('neat'); await s.praise();
}

export default {
  id: 'sort', title: 'Sort it out', subject: 'Colours', lang: 'en', packs: ['sort', 'shared'],
  lines, praise: PRAISE, sticker: 'k_ladybird', scene: scene.market, steps: [meet, show, colours]
};
